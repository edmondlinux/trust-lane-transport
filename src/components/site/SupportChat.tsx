import Script from "next/script";
import { smartsuppKey } from "@/content/site";

/** The chat with Customer Care in the corner of the page, from smartsupp.com. */
export function SupportChat() {
  return (
    <Script id="smartsupp-chat">
      {`window._smartsupp = window._smartsupp || {};
_smartsupp.key = ${JSON.stringify(smartsuppKey)};
window.smartsupp || (function (d) {
  var o = window.smartsupp = function () { o._.push(arguments) };
  o._ = [];
  var c = d.createElement("script");
  c.async = true;
  c.src = "https://www.smartsuppchat.com/loader.js?";
  d.head.appendChild(c);
})(document);`}
    </Script>
  );
}
