import { FaAirbnb, FaShopify } from "react-icons/fa";
import { cx } from "@/lib/cx";

/*
 * REPLACE BEFORE LAUNCH. These are simple stand-ins for four trademarked logos.
 * Swap each one for the official file once you have permission to use it.
 */

/** "Creative", outlined from the Lobster typeface, so nobody has to download it for one word. */
const creative =
  "M19 645Q19 540 54 419Q90 298 168 212Q247 125 368 125Q443 125 489 158Q535 191 535 259Q535 302 518 326Q501 351 465 351Q429 351 408 325Q426 316 440 289Q454 262 454 233Q454 206 440 189Q425 172 393 172Q340 172 292 244Q244 317 214 427Q185 537 185 639Q185 715 211 755Q237 795 305 795Q364 795 414 769Q464 743 500 695L523 705Q498 768 449 810Q400 852 344 872Q288 891 238 891Q125 891 72 834Q19 777 19 645ZM565 375H709L696 437Q730 407 758 391Q785 375 817 375Q849 375 868 397Q886 419 886 450Q886 479 867 501Q848 523 814 523Q792 523 784 512Q777 502 773 482Q770 469 767 463Q764 457 756 457Q735 457 720 466Q706 474 683 495L603 875H459ZM860 722Q860 653 887 570Q914 487 975 426Q1036 366 1130 366Q1240 366 1240 462Q1240 518 1208 565Q1176 612 1123 640Q1070 669 1010 673Q1008 703 1008 713Q1008 762 1025 780Q1042 797 1080 797Q1134 797 1172 772Q1211 747 1257 696H1291Q1180 881 1016 881Q942 881 901 842Q860 804 860 722ZM1163 460Q1163 419 1138 419Q1102 419 1068 482Q1033 545 1018 625Q1055 623 1088 599Q1122 575 1142 538Q1163 501 1163 460ZM1244 720Q1244 646 1274 564Q1303 483 1362 426Q1420 370 1501 370Q1542 370 1562 384Q1582 398 1582 421V428L1593 375H1737L1665 715Q1661 730 1661 747Q1661 790 1702 790Q1730 790 1750 764Q1771 738 1783 696H1825Q1788 804 1734 842Q1679 881 1624 881Q1582 881 1556 858Q1531 834 1526 789Q1497 830 1462 856Q1426 881 1377 881Q1320 881 1282 842Q1244 803 1244 720ZM1525 696 1573 470Q1573 457 1563 444Q1553 432 1532 432Q1492 432 1460 478Q1428 525 1410 590Q1392 656 1392 706Q1392 756 1406 770Q1421 784 1442 784Q1467 784 1492 760Q1516 737 1525 696ZM1775 761Q1775 736 1783 696L1843 415H1810L1818 375H1851L1881 237L2029 217L1995 375H2055L2047 415H1987L1923 715Q1919 730 1919 747Q1919 767 1928 776Q1938 784 1960 784Q1989 784 2014 760Q2039 735 2050 696H2092Q2055 804 1997 842Q1939 881 1882 881Q1834 881 1804 851Q1775 821 1775 761ZM2138 242Q2138 209 2161 186Q2184 162 2217 162Q2250 162 2274 186Q2297 209 2297 242Q2297 275 2274 298Q2250 321 2217 321Q2184 321 2161 298Q2138 275 2138 242ZM2042 761Q2042 736 2050 696L2118 375H2262L2190 715Q2186 730 2186 747Q2186 767 2196 776Q2205 784 2227 784Q2256 784 2281 760Q2306 735 2317 696H2359Q2322 804 2264 842Q2206 881 2149 881Q2101 881 2072 851Q2042 821 2042 761ZM2308 763Q2308 739 2313 715L2385 375H2529L2457 715Q2452 740 2452 751Q2452 784 2486 784Q2532 784 2572 726Q2611 668 2635 588Q2659 508 2659 450Q2657 455 2646 458Q2635 460 2627 460Q2610 460 2600 444Q2591 428 2591 409Q2591 385 2606 370Q2622 355 2653 355Q2686 355 2701 380Q2716 404 2716 442Q2716 532 2685 634Q2654 737 2590 809Q2526 881 2431 881Q2373 881 2340 852Q2308 822 2308 763ZM2717 722Q2717 653 2744 570Q2771 487 2832 426Q2893 366 2987 366Q3097 366 3097 462Q3097 518 3065 565Q3033 612 2980 640Q2927 669 2867 673Q2865 695 2865 703Q2865 786 2927 786Q2955 786 2987 771Q3019 756 3045 733Q3018 881 2872 881Q2799 881 2758 842Q2717 804 2717 722ZM3020 460Q3020 419 2995 419Q2960 419 2926 482Q2891 546 2874 625Q2912 624 2946 600Q2979 576 3000 538Q3020 501 3020 460Z";

export type BrandId = "amazon" | "creative-market" | "airbnb" | "shopify";

/** Drawn in the current text colour, or in the brand's colours when `colored`. */
export function BrandLogo({
  brand,
  colored = false,
  className,
}: {
  brand: BrandId;
  colored?: boolean;
  className?: string;
}) {
  const tint = (color: string) => (colored ? { color } : undefined);

  return (
    <span
      aria-hidden
      className={cx("inline-flex items-center leading-none", colored && "text-ink", className)}
    >
      {brand === "amazon" && (
        <span className="relative pb-[0.34em] text-[1.25em] font-bold tracking-[-0.045em]">
          amazon
          <svg
            viewBox="0 0 60 13"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={tint("#ff9900")}
            className="absolute bottom-0 left-[14%] w-[72%]"
          >
            <path d="M2 2.5c17 10 38 10 53 1.5M48.5 2.2l8-.4-1.8 7.4" />
          </svg>
        </span>
      )}
      {brand === "creative-market" && (
        <span className="flex flex-col items-center gap-[0.14em]" style={tint("#5a7d2a")}>
          <svg
            viewBox="0 0 3097 1000"
            fill="currentColor"
            className="h-[1.35em] w-auto overflow-visible"
          >
            <path d={creative} />
          </svg>
          <span className="text-[0.4em] font-semibold tracking-[0.24em]">MARKET</span>
        </span>
      )}
      {brand === "airbnb" && (
        <span className="flex items-center gap-[0.3em]" style={tint("#ff5a5f")}>
          <FaAirbnb className="size-[1.25em]" />
          <span className="font-semibold tracking-[-0.03em]">airbnb</span>
        </span>
      )}
      {brand === "shopify" && (
        <span className="flex items-center gap-[0.22em]">
          <FaShopify className="size-[1.15em]" style={tint("#5e8e3e")} />
          <span className="font-bold tracking-[-0.03em] italic">shopify</span>
        </span>
      )}
    </span>
  );
}
