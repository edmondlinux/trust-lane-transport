/**
 * Draws a photo as the page of a book. The page rolls up from its bottom right
 * corner, shows its blue back, and uncovers the photo underneath.
 *
 * It is one full-screen shader. Positions are in CSS pixels from the top left
 * corner of the page.
 */

export type Photo = {
  image: HTMLImageElement;
  /** Brightness, from 0 to 1. White text has to stay readable on it. */
  light: number;
  /** Whether it gets darker behind the menu and the text, at the top and the bottom. */
  shaded: boolean;
};

/** `open` turns the page away, `close` brings a page back over the one you see. */
export type Way = "open" | "close";

const vertexShader = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1);
}`;

const fragmentShader = `#version 300 es
precision highp float;

uniform vec2 size;       // of the page
uniform float pixel;     // size of one screen pixel
uniform vec2 toCorner;   // the page is rolled up from this direction
uniform float fold;      // where the page starts to lift, measured along toCorner
uniform float radius;    // of the roll
uniform float shadow;    // strength, from 0 to 1
uniform vec3 paper;      // colour of the back of the page
uniform sampler2D pagePhoto, belowPhoto;
uniform vec4 pageCrop, belowCrop;
uniform vec2 pageLight, belowLight;  // brightness, and 1 for darker ends
out vec4 color;

const float HALF_TURN = 3.14159265;

// Distance to the edge of the page, negative on the page.
float edge(vec2 p) {
  vec2 d = max(-p, p - size);
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

float covers(vec2 p) {
  return 1.0 - smoothstep(-pixel, 0.0, edge(p));
}

vec3 photo(sampler2D picture, vec4 crop, vec2 p) {
  return texture(picture, clamp(p / size, 0.0, 1.0) * crop.xy + crop.zw, -0.5).rgb;
}

// Same as the gradients in HeroBook.
float brightness(vec2 light, vec2 p) {
  float y = p.y / size.y;
  float dark = 0.62 * clamp((y - 0.35) / 0.65, 0.0, 1.0) + 0.46 * clamp(1.0 - y / 0.26, 0.0, 1.0);
  return light.x * (1.0 - light.y * dark);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x * pixel, size.y - gl_FragCoord.y * pixel);
  float past = dot(p, toCorner) - fold;

  // Angle on the roll: 0 where it touches the page, a quarter turn at its rim.
  float angle = asin(clamp(past / radius, 0.0, 1.0));
  float onRoll = 1.0 - smoothstep(radius - pixel, radius, past);

  // Two parts of the page can be at this spot: its front, and above that its back.
  vec2 front = p + (radius * angle - max(past, 0.0)) * toCorner;
  vec2 back = p + (radius * (HALF_TURN - angle) - max(past, 0.0) - 2.0 * min(past, 0.0)) * toCorner;
  vec2 rim = p + (radius * HALF_TURN * 0.5 - past) * toCorner;

  float gap = length(vec2(max(past - radius, 0.0), max(edge(rim), 0.0)));
  float shadeBelow = 0.62 * shadow * exp(-gap / (radius * 0.95));
  float shadeFront = 0.5 * shadow * exp(-max(edge(back), 0.0) / (radius * 0.8));

  color.a = 1.0;
  color.rgb = photo(belowPhoto, belowCrop, p) * brightness(belowLight, p) * (1.0 - shadeBelow);

  float bend = angle / (HALF_TURN * 0.5);
  vec3 printed = photo(pagePhoto, pageCrop, front) * brightness(pageLight, front);
  printed *= (1.0 - shadeFront) * mix(1.0, 0.35, bend * sqrt(bend));
  color.rgb = mix(color.rgb, printed, past < 0.0 ? 1.0 : covers(front) * onRoll);

  // The photo shines through the paper a little.
  float through = dot(photo(pagePhoto, pageCrop, back), vec3(0.3, 0.59, 0.11));
  float glow = mix(1.0, 0.4, smoothstep(0.1, 1.0, bend)) + 0.2 * exp(-pow((bend - 0.34) / 0.2, 2.0));
  color.rgb = mix(color.rgb, paper * (0.82 + 0.42 * through) * glow, covers(back) * onRoll);
}`;

const uniforms = [
  "size",
  "pixel",
  "toCorner",
  "fold",
  "radius",
  "shadow",
  "paper",
  "pagePhoto",
  "belowPhoto",
  "pageCrop",
  "belowCrop",
  "pageLight",
  "belowLight",
] as const;

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

export class PageTurner {
  /** Returns nothing when the browser can't draw this smoothly. */
  static create(canvas: HTMLCanvasElement, paper: string) {
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl || gl.isContextLost()) return;
    try {
      return new PageTurner(canvas, gl, paper);
    } catch {
      return;
    }
  }

  /** The photo on top, or the one that is about to be. */
  showing?: Photo;
  /** Called at the end of each turn. */
  onRest?: () => void;

  /** The page that is turned, or lies flat on top. */
  private page?: Photo;
  private below?: Photo;
  /** 0 lies flat, 1 has left the picture. */
  private turned = 0;
  /** How far the corner is lifted: 1 at rest, 2 under the mouse. */
  private corner = 0;
  /** The turn that is going on. */
  private turn?: { from: Photo; to: Photo; way: Way };

  private readonly program: WebGLProgram;
  private readonly at = {} as Record<(typeof uniforms)[number], WebGLUniformLocation | null>;
  private readonly textures = new Map<HTMLImageElement, WebGLTexture>();
  private readonly resizer: ResizeObserver;
  private width = 0;
  private height = 0;
  private pixel = 1;
  private frame = 0;

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: WebGL2RenderingContext,
    paper: string,
  ) {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertexShader],
      [gl.FRAGMENT_SHADER, fragmentShader],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("No shader");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "The shader doesn't link");
    }
    this.program = program;
    for (const name of uniforms) this.at[name] = gl.getUniformLocation(program, name);

    gl.useProgram(program);
    gl.uniform1i(this.at.pagePhoto, 0);
    gl.uniform1i(this.at.belowPhoto, 1);
    const [red, green, blue] = [1, 3, 5].map((i) => parseInt(paper.slice(i, i + 2), 16) / 255);
    gl.uniform3f(this.at.paper, red, green, blue);

    this.resizer = new ResizeObserver(() => {
      this.measure();
      this.draw();
    });
    this.resizer.observe(canvas);
    this.measure();
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.resizer.disconnect();
    for (const texture of this.textures.values()) this.gl.deleteTexture(texture);
    this.gl.deleteProgram(this.program);
  }

  /** Puts a photo on top without turning a page. The canvas has to be visible by now. */
  lay(photo: Photo) {
    cancelAnimationFrame(this.frame);
    this.turn = undefined;
    this.page = photo;
    this.showing = photo;
    if (this.below === photo) this.below = undefined;
    this.turned = 0;
    this.corner = 0;
    this.draw();
  }

  /** For an image that got another file, such as after a phone was turned sideways. */
  refresh(image: HTMLImageElement) {
    const texture = this.textures.get(image);
    if (!texture) return;
    this.gl.deleteTexture(texture);
    this.textures.delete(image);
    this.draw();
  }

  /** Lifts the corner a little, so the next photo shows below it. */
  peek(next: Photo) {
    if (this.turn || !this.page || next === this.page) return;
    this.below = next;
    // This takes a moment, so it comes before the movement.
    this.texture(next.image);
    this.animate(450, easeOut, this.corner, 1, (value) => (this.corner = value));
  }

  /** Lifts the corner further while the mouse is on it. */
  lift(up: boolean) {
    if (this.turn || !this.below) return;
    this.animate(260, easeOut, this.corner, up ? 2 : 1, (value) => (this.corner = value));
  }

  /**
   * Turns to another photo, after `wait` milliseconds. A turn that is still going
   * on ends at once.
   */
  turnTo(photo: Photo, way: Way, wait = 0) {
    if (this.turn) this.lay(this.turn.to);
    const start = () => this.hold(photo, way) && this.letGo(true, wait);
    if (way === "open" || this.corner === 0) return start();
    this.showing = photo;
    this.animate(140, smooth, this.corner, 0, (value) => (this.corner = value), start);
  }

  /** Starts a turn that follows the finger: `follow` moves it, `letGo` ends it. */
  hold(photo: Photo, way: Way) {
    if (this.turn) this.lay(this.turn.to);
    const from = this.page;
    if (!from || photo === from) return false;
    cancelAnimationFrame(this.frame);
    this.turn = { from, to: photo, way };
    this.showing = photo;
    if (way === "open") {
      this.below = photo;
    } else {
      this.below = from;
      this.page = photo;
      this.turned = 1;
      this.corner = 0;
    }
    this.draw();
    return true;
  }

  /** `amount` goes from 0, the start of the turn, to 1, its end. */
  follow(amount: number) {
    if (!this.turn) return;
    this.turned = this.turn.way === "open" ? amount : 1 - amount;
    this.draw();
  }

  /** Finishes the turn by itself, or puts the page back. */
  letGo(done: boolean, wait = 0) {
    if (!this.turn) return;
    const { from, to, way } = this.turn;
    const result = done ? to : from;
    this.turn = { from, to: result, way };
    this.showing = result;
    const end = (way === "open") === done ? 1 : 0;
    const left = Math.abs(end - this.turned);
    this.animate(
      (680 + Math.min(this.width, 1600) * 0.36) * Math.max(left, 0.35),
      left > 0.9 ? smooth : easeOut,
      this.turned,
      end,
      (value) => (this.turned = value),
      () => {
        this.lay(result);
        this.onRest?.();
      },
      wait,
    );
  }

  /** Runs until something else moves the page. */
  private animate(
    duration: number,
    ease: (t: number) => number,
    from: number,
    to: number,
    set: (value: number) => void,
    done?: () => void,
    wait = 0,
  ) {
    cancelAnimationFrame(this.frame);
    let before: number | undefined;
    let passed = -wait;
    const step = (now: number) => {
      // On a busy computer a frame can take long. Then go on from here, instead of
      // skipping what nobody has seen.
      passed += Math.min(now - (before ?? now), 100);
      before = now;
      const t = Math.min(Math.max(passed / duration, 0), 1);
      set(mix(from, to, ease(t)));
      this.draw();
      if (t < 1) this.frame = requestAnimationFrame(step);
      else done?.();
    };
    this.frame = requestAnimationFrame(step);
  }

  private measure() {
    const { canvas } = this;
    this.width = canvas.clientWidth;
    this.height = canvas.clientHeight;
    // More than two pixels per CSS pixel costs time and shows no difference here.
    this.pixel = 1 / Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(this.width / this.pixel);
    canvas.height = Math.round(this.height / this.pixel);
  }

  private draw() {
    if (!this.width) this.measure();
    const { gl, at, width, height, page, turned } = this;
    if (!page || !width || !height) return;

    // The roll starts at the corner and gets steeper, as if the page hangs on a spine.
    const tilt = mix(45, 13, smooth(turned)) * (Math.PI / 180);
    const toCorner = [Math.cos(tilt), Math.sin(tilt)] as const;
    const corner = this.corner * (this.corner > 1 ? 0.75 + 0.25 / this.corner : 1);
    const large = Math.min(width * 0.12, height * 0.2);
    const radius = Math.max(mix(corner * 9, large, smooth(Math.min(turned * 2.5, 1))), 0.01);
    const start = width * toCorner[0] + height * toCorner[1] - corner * 62;

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);
    gl.uniform2f(at.size, width, height);
    gl.uniform1f(at.pixel, this.pixel);
    gl.uniform2f(at.toCorner, ...toCorner);
    gl.uniform1f(at.fold, mix(start, -1.8 * large, turned));
    gl.uniform1f(at.radius, radius);
    gl.uniform1f(at.shadow, Math.min((1 - turned) * 6, 1));
    this.use(page, 0, at.pageCrop, at.pageLight);
    this.use(this.below ?? page, 1, at.belowCrop, at.belowLight);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private use(
    { image, light, shaded }: Photo,
    unit: number,
    crop: WebGLUniformLocation | null,
    brightness: WebGLUniformLocation | null,
  ) {
    const { gl, width, height } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, this.texture(image));
    // The same as `object-fit: cover` with the image's own `object-position`.
    const { naturalWidth, naturalHeight } = image;
    const scale = Math.max(width / naturalWidth, height / naturalHeight);
    const share = [width / scale / naturalWidth, height / scale / naturalHeight];
    const position = getComputedStyle(image).objectPosition.split(" ");
    const [left, top] = position.map((value, i) => (1 - share[i]) * (parseFloat(value) / 100));
    gl.uniform4f(crop, share[0], share[1], left, top);
    gl.uniform2f(brightness, light, shaded ? 1 : 0);
  }

  /** Sends a photo to the graphics card. Three are enough for any turn. */
  private texture(image: HTMLImageElement) {
    const { gl, textures } = this;
    const known = textures.get(image);
    if (known) return known;
    for (const [other, texture] of textures) {
      if (textures.size < 3) break;
      if (other === this.page?.image || other === this.below?.image) continue;
      gl.deleteTexture(texture);
      textures.delete(other);
    }
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    textures.set(image, texture);
    return texture;
  }
}
