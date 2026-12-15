/**
 * GSAP + plugins, registered once. Only imported by files in ./ (loaded through HeavyEffect),
 * so GSAP never ships on the critical path or under lite / reduced motion.
 * GSAP and all its plugins (SplitText, ScrollTrigger) are free for commercial use.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };
