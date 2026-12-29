"use client";
import * as React from "react";
import {
  Clock3,
  Smile,
  Dog,
  Apple,
  Volleyball,
  Car,
  Lightbulb,
  Heart,
  Flag,
  ChevronsRight,
  Search,
  SmilePlus,
  X,
  Grid3x3,
  Hand,
} from "lucide-react";

// Animate outside scrolling containers so particles survive menu dismissal.
function burst(anchor: HTMLElement, emoji: string, count = 15) {
  if (
    !anchor.isConnected ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const r = anchor.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText =
    "position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483647;user-select:none";
  document.body.append(layer);
  const down = r.top < 115;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.textContent = emoji;
    p.style.cssText = `position:absolute;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;font:normal ${19 + Math.random() * 17}px/1 "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;opacity:0`;
    layer.append(p);
    const velocity = (i / (count - 1) - 0.5) * 310 + (Math.random() - 0.5) * 36;
    const lift = 270 + Math.random() * 260;
    const spin = (Math.random() - 0.5) * 150;
    const frames = Array.from({ length: 25 }, (_, j) => {
      const t = j / 24;
      return {
        transform: `translate(-50%,-50%) translate(${velocity * t}px,${(down ? -1 : 1) * (325 * t * t - lift * t)}px) rotate(${spin * t}deg) scale(${Math.min(1, 0.35 + t * 5) * (1 - 0.43 * t * t)})`,
        opacity: Math.max(0, Math.min(1, t * 12, (1 - t) * 3.6)),
      };
    });
    p.animate?.(frames, {
      duration: 760 + Math.random() * 320,
      delay: Math.random() * 115,
      easing: "linear",
    });
  }
  window.setTimeout(() => layer.remove(), 1250);
}

function useEmojiPress(
  onPick: (emoji: string, strong: boolean) => void,
  holdMs: number,
  doubleTap = false,
  /** Return true to take the hold over: no burst, and releasing picks nothing. */
  onHold?: (el: HTMLButtonElement, emoji: string) => boolean,
) {
  const active = React.useRef<{
    el: HTMLButtonElement;
    id: number;
    x: number;
    y: number;
    held: boolean;
    timer: number;
    repeat?: number;
  } | null>(null);
  const last = React.useRef({ emoji: "", at: 0 });
  const [pressed, set] = React.useState("");
  const cancel = React.useCallback(() => {
    const a = active.current;
    if (!a) return;
    window.clearTimeout(a.timer);
    window.clearInterval(a.repeat);
    active.current = null;
    set("");
  }, []);
  React.useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      cancel();
    };
  }, [cancel]);
  function bind(emoji: string): React.ButtonHTMLAttributes<HTMLButtonElement> {
    function begin(el: HTMLButtonElement, id: number, x = 0, y = 0) {
      if (active.current) return;
      const timer = window.setTimeout(() => {
        const a = active.current;
        if (!a || !el.isConnected) {
          cancel();
          return;
        }
        a.held = true;
        if (onHold?.(el, emoji)) {
          cancel();
          return;
        }
        set(emoji);
        burst(el, emoji);
        a.repeat = window.setInterval(() => {
          if (!el.isConnected) cancel();
          else burst(el, emoji, 7);
        }, 330);
      }, holdMs);
      active.current = { el, id, x, y, held: false, timer };
    }
    function end(id: number) {
      const a = active.current;
      if (!a || a.id !== id) return;
      const now = performance.now();
      const twice =
        doubleTap &&
        !a.held &&
        last.current.emoji === emoji &&
        now - last.current.at < 310;
      last.current = { emoji: twice || a.held ? "" : emoji, at: now };
      cancel();
      if (twice) {
        burst(a.el, emoji);
        return;
      }
      onPick(emoji, a.held);
    }
    return {
      className: pressed === emoji ? "emoji-held" : "",
      onContextMenu: (e) => e.preventDefault(),
      onPointerDown: (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        begin(e.currentTarget, e.pointerId, e.clientX, e.clientY);
      },
      onPointerMove: (e) => {
        const a = active.current;
        if (
          a &&
          a.id === e.pointerId &&
          Math.hypot(a.x - e.clientX, a.y - e.clientY) > 22
        )
          cancel();
      },
      onPointerCancel: cancel,
      onLostPointerCapture: (e) => {
        if (active.current?.id === e.pointerId) cancel();
      },
      onPointerUp: (e) => end(e.pointerId),
      onBlur: (e) => {
        if (active.current?.el === e.currentTarget) cancel();
      },
      onKeyDown: (e) => {
        if (e.key === "Escape") cancel();
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (!e.repeat) begin(e.currentTarget, -1);
        }
      },
      onKeyUp: (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          end(-1);
        }
      },
      onClick: (e) => {
        if (e.detail === 0 && !active.current) onPick(emoji, false);
      },
    };
  }
  return { bind, cancel };
}

export type EmojiBoardProps = {
  holdMs?: number;
  onSelect?: (emoji: string) => void;
  onClose?: () => void;
  className?: string;
  storageKey?: string;
};
const tabs = [
  "Recent",
  "Smileys",
  "Nature",
  "Food",
  "Activities",
  "Travel",
  "Objects",
  "Symbols",
  "Flags",
  "Hands",
];
const icons = [
  Clock3,
  Smile,
  Dog,
  Apple,
  Volleyball,
  Car,
  Lightbulb,
  Heart,
  Flag,
  Hand,
];
const library: [string, string][][] = [
  [
    ["😀", "grinning face"],
    ["😃", "smiling face with open mouth"],
    ["😄", "smiling face with open mouth and smiling eyes"],
    ["😁", "grinning face with smiling eyes"],
    ["😆", "smiling face with open mouth and tightly-closed eyes"],
    ["🥹", "face holding back tears happy cry"],
    ["😅", "smiling face with open mouth and cold sweat"],
    ["😂", "face with tears of joy|laugh lol haha"],
    ["🤣", "rolling on the floor laughing|lol haha"],
    ["🥲", "smiling face with tear"],
    ["☺️", "white smiling face"],
    ["😊", "smiling face with smiling eyes"],
    ["😇", "smiling face with halo"],
    ["🙂", "slightly smiling face"],
    ["🙃", "upside-down face"],
    ["😉", "winking face"],
    ["😌", "relieved face"],
    ["😍", "smiling face with heart-shaped eyes|love"],
    ["🥰", "smiling face with smiling eyes and three hearts|love"],
    ["😘", "face throwing a kiss"],
    ["😗", "kissing face"],
    ["😙", "kissing face with smiling eyes"],
    ["😚", "kissing face with closed eyes"],
    ["😋", "face savouring delicious food"],
    ["😛", "face with stuck-out tongue"],
    ["😝", "face with stuck-out tongue and tightly-closed eyes|silly"],
    ["😜", "face with stuck-out tongue and winking eye"],
    ["🤪", "grinning face with one large and one small eye"],
    ["🤨", "face with one eyebrow raised"],
    ["🧐", "face with monocle"],
    ["🤓", "nerd face"],
    ["😎", "smiling face with sunglasses|cool"],
    ["🥸", "disguised face"],
    ["🤩", "grinning face with star eyes"],
    ["🥳", "face with party horn and party hat|birthday celebrate"],
    ["😔", "pensive face"],
    ["😟", "worried face"],
    ["😕", "confused face"],
    ["🙁", "slightly frowning face"],
    ["☹️", "white frowning face"],
    ["😣", "persevering face"],
    ["😖", "confounded face"],
    ["😫", "tired face"],
    ["😩", "weary face"],
    ["🥺", "face with pleading eyes|puppy please"],
    ["😢", "crying face"],
    ["😭", "loudly crying face|sad tears"],
    ["😤", "face with look of triumph"],
    ["😠", "angry face"],
    ["😡", "pouting face"],
    ["🤬", "serious face with symbols covering mouth"],
    ["🤯", "shocked face with exploding head"],
    ["😳", "flushed face"],
    ["🥵", "overheated face"],
    ["🥶", "freezing face"],
    ["😱", "face screaming in fear"],
    ["😨", "fearful face"],
    ["😰", "face with open mouth and cold sweat"],
    ["😥", "disappointed but relieved face"],
    ["😓", "face with cold sweat"],
    ["🤗", "hugging face"],
    ["🤔", "thinking face"],
    ["🤭", "smiling face with smiling eyes and hand covering mouth"],
    ["🤫", "face with finger covering closed lips"],
    ["🤥", "lying face"],
    ["😶", "face without mouth"],
    ["😐", "neutral face"],
    ["😑", "expressionless face"],
    ["😬", "grimacing face"],
    ["🙄", "face with rolling eyes"],
    ["😯", "hushed face"],
    ["😦", "frowning face with open mouth"],
    ["😧", "anguished face"],
    ["😮", "face with open mouth"],
    ["😲", "astonished face"],
    ["🥱", "yawning face"],
    ["😴", "sleeping face|sleepy"],
    ["🤤", "drooling face"],
    ["😪", "sleepy face"],
    ["😵", "dizzy face"],
    ["🤐", "zipper-mouth face"],
    ["🥴", "face with uneven eyes and wavy mouth"],
    ["🤢", "nauseated face"],
    ["🤮", "face with open mouth vomiting"],
    ["🤧", "sneezing face"],
    ["😷", "face with medical mask"],
    ["🤒", "face with thermometer"],
    ["🤕", "face with head-bandage"],
    ["🤑", "money-mouth face"],
    ["🤠", "face with cowboy hat"],
    ["😈", "smiling face with horns"],
    ["👿", "imp"],
    ["👹", "japanese ogre"],
    ["👺", "japanese goblin"],
    ["🤡", "clown face"],
    ["💩", "pile of poo|poop"],
    ["👻", "ghost"],
    ["💀", "skull|dead"],
    ["☠️", "skull and crossbones"],
    ["👽", "extraterrestrial alien"],
    ["👾", "alien monster"],
    ["🤖", "robot face"],
    ["🎃", "jack-o-lantern"],
    ["😺", "smiling cat face with open mouth"],
    ["😸", "grinning cat face with smiling eyes"],
    ["😹", "cat face with tears of joy"],
    ["😻", "smiling cat face with heart-shaped eyes|love"],
    ["😼", "cat face with wry smile"],
    ["😽", "kissing cat face with closed eyes"],
    ["🙀", "weary cat face"],
    ["😿", "crying cat face"],
    ["😾", "pouting cat face"],
    ["🙈", "see-no-evil monkey"],
    ["🙉", "hear-no-evil monkey"],
    ["🙊", "speak-no-evil monkey"],
  ],
  [
    ["🐶", "dog face|puppy"],
    ["🐱", "cat face|kitten"],
    ["🐭", "mouse face"],
    ["🐹", "hamster face"],
    ["🐰", "rabbit face"],
    ["🦊", "fox face"],
    ["🐻", "bear face"],
    ["🐼", "panda face"],
    ["🐨", "koala"],
    ["🐯", "tiger face"],
    ["🦁", "lion face"],
    ["🐮", "cow face"],
    ["🐷", "pig face"],
    ["🐽", "pig nose"],
    ["🐸", "frog face"],
    ["🐵", "monkey face"],
    ["🐒", "monkey"],
    ["🐔", "chicken"],
    ["🐧", "penguin"],
    ["🐦", "bird"],
    ["🐤", "baby chick"],
    ["🐣", "hatching chick"],
    ["🐥", "front-facing baby chick"],
    ["🦆", "duck"],
    ["🦅", "eagle"],
    ["🦉", "owl"],
    ["🦇", "bat"],
    ["🐺", "wolf face"],
    ["🐗", "boar"],
    ["🐴", "horse face"],
    ["🦄", "unicorn face"],
    ["🐝", "honeybee"],
    ["🐛", "bug"],
    ["🦋", "butterfly"],
    ["🐌", "snail"],
    ["🐞", "lady beetle"],
    ["🐜", "ant"],
    ["🦟", "mosquito"],
    ["🦗", "cricket"],
    ["🕷", "spider"],
    ["🦂", "scorpion"],
    ["🐢", "turtle"],
    ["🐍", "snake"],
    ["🦎", "lizard"],
    ["🦖", "t-rex"],
    ["🦕", "sauropod"],
    ["🐙", "octopus"],
    ["🦑", "squid"],
    ["🦐", "shrimp"],
    ["🦞", "lobster"],
    ["🦀", "crab"],
    ["🐡", "blowfish"],
    ["🐠", "tropical fish"],
    ["🐟", "fish"],
    ["🐬", "dolphin"],
    ["🐳", "spouting whale"],
    ["🐋", "whale"],
    ["🦈", "shark"],
    ["🐊", "crocodile"],
    ["🐅", "tiger"],
    ["🐆", "leopard"],
    ["🦓", "zebra face"],
    ["🦍", "gorilla"],
    ["🦧", "orangutan"],
    ["🐘", "elephant"],
    ["🦛", "hippopotamus"],
    ["🦏", "rhinoceros"],
    ["🐪", "dromedary camel"],
    ["🐫", "bactrian camel"],
    ["🦒", "giraffe face"],
    ["🦘", "kangaroo"],
    ["🐃", "water buffalo"],
    ["🐂", "ox"],
    ["🐄", "cow"],
    ["🐎", "horse"],
    ["🐖", "pig"],
    ["🐏", "ram"],
    ["🐑", "sheep"],
    ["🐐", "goat"],
    ["🦙", "llama"],
    ["🐕", "dog"],
    ["🐩", "poodle"],
    ["🐈", "cat"],
    ["🐓", "rooster"],
    ["🦃", "turkey"],
    ["🦚", "peacock"],
    ["🦜", "parrot"],
    ["🦢", "swan"],
    ["🦩", "flamingo"],
    ["🕊", "dove of peace"],
    ["🐇", "rabbit"],
    ["🦝", "raccoon"],
    ["🦨", "skunk"],
    ["🦡", "badger"],
    ["🦦", "otter"],
    ["🦥", "sloth"],
    ["🐁", "mouse"],
    ["🐀", "rat"],
    ["🐿", "chipmunk"],
    ["🦔", "hedgehog"],
    ["🐾", "paw prints"],
    ["🐉", "dragon"],
    ["🌵", "cactus"],
    ["🎄", "christmas tree"],
    ["🌲", "evergreen tree"],
    ["🌳", "deciduous tree"],
    ["🌴", "palm tree"],
    ["🌱", "seedling"],
    ["🌿", "herb"],
    ["☘️", "shamrock"],
    ["🍀", "four leaf clover"],
    ["🎍", "pine decoration"],
    ["🎋", "tanabata tree"],
    ["🍃", "leaf fluttering in wind"],
    ["🍂", "fallen leaf"],
    ["🍁", "maple leaf"],
    ["🍄", "mushroom"],
    ["🐚", "spiral shell"],
    ["🌾", "ear of rice"],
    ["💐", "bouquet"],
    ["🌷", "tulip"],
    ["🌹", "rose"],
    ["🥀", "wilted flower"],
    ["🌺", "hibiscus"],
    ["🌸", "cherry blossom"],
    ["🌼", "blossom"],
    ["🌻", "sunflower"],
    ["🌞", "sun with face"],
    ["🌝", "full moon with face"],
    ["🌙", "crescent moon"],
    ["🌎", "earth globe americas"],
    ["🌍", "earth globe europe-africa"],
    ["🌏", "earth globe asia-australia"],
    ["⭐", "white medium star"],
    ["🌟", "glowing star"],
    ["✨", "sparkles"],
    ["⚡️", "high voltage sign"],
    ["☄️", "comet"],
    ["💥", "collision symbol"],
    ["🔥", "fire|lit hot fire"],
    ["🌈", "rainbow"],
    ["☀️", "black sun with rays"],
    ["🌤", "white sun with small cloud"],
    ["⛅️", "sun behind cloud"],
    ["☁️", "cloud"],
    ["🌧", "cloud with rain"],
    ["⛈️", "thunder cloud and rain"],
    ["🌩", "cloud with lightning"],
    ["❄", "snowflake"],
    ["☃️", "snowman"],
    ["⛄️", "snowman without snow"],
    ["💨", "dash symbol"],
    ["💧", "droplet"],
    ["💦", "splashing sweat symbol"],
    ["☔️", "umbrella with rain drops"],
    ["🌊", "water wave"],
  ],
  [
    ["🍏", "green apple"],
    ["🍎", "red apple"],
    ["🍐", "pear"],
    ["🍊", "tangerine"],
    ["🍋", "lemon"],
    ["🍌", "banana"],
    ["🍉", "watermelon"],
    ["🍇", "grapes"],
    ["🍓", "strawberry"],
    ["🍈", "melon"],
    ["🍒", "cherries"],
    ["🍑", "peach"],
    ["🥭", "mango"],
    ["🍍", "pineapple"],
    ["🥥", "coconut"],
    ["🥝", "kiwifruit"],
    ["🍅", "tomato"],
    ["🍆", "aubergine"],
    ["🥑", "avocado"],
    ["🥦", "broccoli"],
    ["🥬", "leafy green"],
    ["🥒", "cucumber"],
    ["🌶", "hot pepper"],
    ["🌽", "ear of maize"],
    ["🥕", "carrot"],
    ["🧄", "garlic"],
    ["🧅", "onion"],
    ["🥔", "potato"],
    ["🍠", "roasted sweet potato"],
    ["🥐", "croissant"],
    ["🥯", "bagel"],
    ["🍞", "bread"],
    ["🥖", "baguette bread"],
    ["🥨", "pretzel"],
    ["🧀", "cheese wedge"],
    ["🥚", "egg"],
    ["🍳", "cooking"],
    ["🥞", "pancakes"],
    ["🧇", "waffle"],
    ["🥓", "bacon"],
    ["🥩", "cut of meat"],
    ["🍗", "poultry leg"],
    ["🍖", "meat on bone"],
    ["🌭", "hot dog"],
    ["🍔", "hamburger"],
    ["🍟", "french fries|fries"],
    ["🍕", "slice of pizza"],
    ["🥪", "sandwich"],
    ["🥙", "stuffed flatbread"],
    ["🧆", "falafel"],
    ["🌮", "taco"],
    ["🌯", "burrito"],
    ["🥗", "green salad"],
    ["🥘", "shallow pan of food"],
    ["🥫", "canned food"],
    ["🍝", "spaghetti"],
    ["🍜", "steaming bowl"],
    ["🍲", "pot of food"],
    ["🍛", "curry and rice"],
    ["🍣", "sushi"],
    ["🍱", "bento box"],
    ["🥟", "dumpling"],
    ["🍤", "fried shrimp"],
    ["🍙", "rice ball"],
    ["🍚", "cooked rice"],
    ["🍘", "rice cracker"],
    ["🍥", "fish cake with swirl design"],
    ["🥠", "fortune cookie"],
    ["🥮", "moon cake"],
    ["🍢", "oden"],
    ["🍡", "dango"],
    ["🍧", "shaved ice"],
    ["🍨", "ice cream"],
    ["🍦", "soft ice cream"],
    ["🥧", "pie"],
    ["🧁", "cupcake"],
    ["🍰", "shortcake"],
    ["🎂", "birthday cake"],
    ["🍮", "custard"],
    ["🍭", "lollipop"],
    ["🍬", "candy"],
    ["🍫", "chocolate bar"],
    ["🍿", "popcorn"],
    ["🍩", "doughnut"],
    ["🍪", "cookie"],
    ["🌰", "chestnut"],
    ["🥜", "peanuts"],
    ["🍯", "honey pot"],
    ["🥛", "glass of milk"],
    ["☕️", "hot beverage|coffee tea"],
    ["🍵", "teacup without handle"],
    ["🧃", "beverage box"],
    ["🥤", "cup with straw"],
    ["🍶", "sake bottle and cup"],
    ["🍺", "beer mug"],
    ["🍻", "clinking beer mugs"],
    ["🥂", "clinking glasses"],
    ["🍷", "wine glass"],
    ["🥃", "tumbler glass"],
    ["🍸", "cocktail glass"],
    ["🍹", "tropical drink"],
    ["🍾", "bottle with popping cork"],
    ["🧊", "ice cube"],
    ["🥄", "spoon"],
    ["🍴", "fork and knife"],
    ["🍽", "fork and knife with plate"],
  ],
  [
    ["⚽️", "soccer ball"],
    ["🏀", "basketball and hoop"],
    ["🏈", "american football"],
    ["⚾️", "baseball"],
    ["🥎", "softball"],
    ["🎾", "tennis racquet and ball"],
    ["🏐", "volleyball"],
    ["🏉", "rugby football"],
    ["🥏", "flying disc"],
    ["🎱", "billiards"],
    ["🏓", "table tennis paddle and ball"],
    ["🏸", "badminton racquet and shuttlecock"],
    ["🏒", "ice hockey stick and puck"],
    ["🏑", "field hockey stick and ball"],
    ["🥍", "lacrosse stick and ball"],
    ["🏏", "cricket bat and ball"],
    ["🥅", "goal net"],
    ["⛳️", "flag in hole"],
    ["🏹", "bow and arrow"],
    ["🎣", "fishing pole and fish"],
    ["🥊", "boxing glove"],
    ["🥋", "martial arts uniform"],
    ["🎽", "running shirt with sash"],
    ["🛹", "skateboard"],
    ["🛷", "sled"],
    ["⛸️", "ice skate"],
    ["🥌", "curling stone"],
    ["🎿", "ski and ski boot"],
    ["🏂", "snowboarder"],
    ["🏋", "weight lifter"],
    ["🤸", "person doing cartwheel"],
    ["🤺", "fencer"],
    ["🏇", "horse racing"],
    ["🏌", "golfer"],
    ["🏄", "surfer"],
    ["🏊", "swimmer"],
    ["🚣", "rowboat"],
    ["🚴", "bicyclist"],
    ["🏆", "trophy"],
    ["🥇", "first place medal"],
    ["🥈", "second place medal"],
    ["🥉", "third place medal"],
    ["🏅", "sports medal"],
    ["🎖", "military medal"],
    ["🎪", "circus tent"],
    ["🎭", "performing arts"],
    ["🎨", "artist palette"],
    ["🎬", "clapper board"],
    ["🎤", "microphone"],
    ["🎧", "headphone"],
    ["🎼", "musical score"],
    ["🎹", "musical keyboard"],
    ["🥁", "drum with drumsticks"],
    ["🎷", "saxophone"],
    ["🎺", "trumpet"],
    ["🎸", "guitar"],
    ["🎻", "violin"],
    ["🎲", "game die"],
    ["♟️", "black chess pawn"],
    ["🎯", "direct hit"],
    ["🎳", "bowling"],
    ["🎮", "video game"],
    ["🎰", "slot machine"],
    ["🧩", "jigsaw puzzle piece"],
  ],
  [
    ["🚗", "automobile"],
    ["🚕", "taxi"],
    ["🚙", "recreational vehicle"],
    ["🚌", "bus"],
    ["🚎", "trolleybus"],
    ["🏎", "racing car"],
    ["🚓", "police car"],
    ["🚑", "ambulance"],
    ["🚒", "fire engine"],
    ["🚐", "minibus"],
    ["🚚", "delivery truck"],
    ["🚛", "articulated lorry"],
    ["🚜", "tractor"],
    ["🛴", "scooter"],
    ["🚲", "bicycle"],
    ["🛵", "motor scooter"],
    ["🏍", "racing motorcycle"],
    ["🚨", "police cars revolving light"],
    ["🚔", "oncoming police car"],
    ["🚍", "oncoming bus"],
    ["🚘", "oncoming automobile"],
    ["🚖", "oncoming taxi"],
    ["🚡", "aerial tramway"],
    ["🚠", "mountain cableway"],
    ["🚟", "suspension railway"],
    ["🚃", "railway car"],
    ["🚋", "tram car"],
    ["🚞", "mountain railway"],
    ["🚝", "monorail"],
    ["🚄", "high-speed train"],
    ["🚅", "high-speed train with bullet nose"],
    ["🚈", "light rail"],
    ["🚂", "steam locomotive"],
    ["🚆", "train"],
    ["🚇", "metro"],
    ["🚊", "tram"],
    ["🚉", "station"],
    ["✈", "airplane"],
    ["🛫", "airplane departure"],
    ["🛬", "airplane arriving"],
    ["🛩", "small airplane"],
    ["💺", "seat"],
    ["🛰", "satellite"],
    ["🚀", "rocket"],
    ["🛸", "flying saucer"],
    ["🚁", "helicopter"],
    ["🛶", "canoe"],
    ["⛵️", "sailboat"],
    ["🚤", "speedboat"],
    ["🛥", "motor boat"],
    ["🛳", "passenger ship"],
    ["⛴️", "ferry"],
    ["🚢", "ship"],
    ["⚓️", "anchor"],
    ["🚧", "construction sign"],
    ["🚦", "vertical traffic light"],
    ["🚥", "horizontal traffic light"],
    ["🚏", "bus stop"],
    ["🗺", "world map"],
    ["🗿", "moyai"],
    ["🗽", "statue of liberty"],
    ["🗼", "tokyo tower"],
    ["🏰", "european castle"],
    ["🏯", "japanese castle"],
    ["🏟", "stadium"],
    ["🎡", "ferris wheel"],
    ["🎢", "roller coaster"],
    ["🎠", "carousel horse"],
    ["⛲️", "fountain"],
    ["⛱️", "umbrella on ground"],
    ["🏖️", "beach with umbrella"],
    ["🏝️", "desert island"],
    ["🏜️", "desert"],
    ["🌋", "volcano"],
    ["⛰️", "mountain"],
    ["🏔", "snow capped mountain"],
    ["🏕️", "camping"],
    ["⛺️", "tent"],
    ["🏠", "house building"],
    ["🏡", "house with garden"],
    ["🏢", "office building"],
    ["🏥", "hospital"],
    ["🏦", "bank"],
    ["🏨", "hotel"],
    ["🏫", "school"],
    ["🏭", "factory"],
    ["⛪️", "church"],
    ["🕌", "mosque"],
    ["🛕", "hindu temple"],
    ["🌅", "sunrise"],
    ["🌄", "sunrise over mountains"],
    ["🌇", "sunset over buildings"],
    ["🌆", "cityscape at dusk"],
    ["🏙", "cityscape"],
    ["🌃", "night with stars"],
    ["🌉", "bridge at night"],
    ["🌌", "milky way"],
    ["🌠", "shooting star"],
    ["🎆", "fireworks"],
    ["🎇", "firework sparkler"],
  ],
  [
    ["⌚️", "watch"],
    ["📱", "mobile phone"],
    ["💻", "personal computer"],
    ["⌨️", "keyboard"],
    ["🖥", "desktop computer"],
    ["🖨", "printer"],
    ["🖱", "three button mouse"],
    ["🕹", "joystick"],
    ["💽", "minidisc"],
    ["💾", "floppy disk"],
    ["💿", "optical disc"],
    ["📀", "dvd"],
    ["📷", "camera"],
    ["📸", "camera with flash"],
    ["📹", "video camera"],
    ["🎥", "movie camera"],
    ["📽", "film projector"],
    ["📞", "telephone receiver"],
    ["☎️", "black telephone"],
    ["📟", "pager"],
    ["📠", "fax machine"],
    ["📺", "television"],
    ["📻", "radio"],
    ["🎙", "studio microphone"],
    ["⏰️", "alarm clock"],
    ["⌛️", "hourglass"],
    ["🔋", "battery"],
    ["🔌", "electric plug"],
    ["💡", "electric light bulb|idea"],
    ["🔦", "electric torch"],
    ["🕯", "candle"],
    ["💸", "money with wings"],
    ["💵", "banknote with dollar sign"],
    ["💰", "money bag"],
    ["💳", "credit card"],
    ["💎", "gem stone"],
    ["⚖️", "scales"],
    ["🔧", "wrench"],
    ["🔨", "hammer"],
    ["⚒️", "hammer and pick"],
    ["🛠", "hammer and wrench"],
    ["⚙️", "gear"],
    ["🧲", "magnet"],
    ["🧪", "test tube"],
    ["🔬", "microscope"],
    ["🔭", "telescope"],
    ["💊", "pill"],
    ["🩹", "adhesive bandage"],
    ["🚪", "door"],
    ["🛏", "bed"],
    ["🛋", "couch and lamp"],
    ["🪑", "chair"],
    ["🚿", "shower"],
    ["🛁", "bathtub"],
    ["🧼", "bar of soap"],
    ["🧸", "teddy bear"],
    ["🎁", "wrapped present"],
    ["🎈", "balloon"],
    ["🎉", "party popper|party celebrate"],
    ["🎊", "confetti ball"],
    ["🎀", "ribbon"],
    ["✉", "envelope"],
    ["📩", "envelope with downwards arrow above"],
    ["💌", "love letter"],
    ["📦", "package"],
    ["📫", "closed mailbox with raised flag"],
    ["📜", "scroll"],
    ["📄", "page facing up"],
    ["📚", "books"],
    ["📖", "open book"],
    ["📅", "calendar"],
    ["📆", "tear-off calendar"],
    ["🗓", "spiral calendar pad"],
    ["📊", "bar chart"],
    ["📈", "chart with upwards trend"],
    ["📉", "chart with downwards trend"],
    ["📋", "clipboard"],
    ["📌", "pushpin"],
    ["📍", "round pushpin"],
    ["📎", "paperclip"],
    ["✂", "black scissors"],
    ["🖊", "lower left ballpoint pen"],
    ["✏️", "pencil"],
    ["📝", "memo"],
    ["🔍", "left-pointing magnifying glass"],
    ["🔒", "lock"],
    ["🔓", "open lock"],
    ["🔑", "key"],
    ["🔔", "bell"],
    ["📢", "public address loudspeaker"],
    ["🎵", "musical note"],
    ["🎶", "multiple musical notes"],
  ],
  [
    ["❤️", "red heart|red love love"],
    ["🧡", "orange heart|love"],
    ["💛", "yellow heart|love"],
    ["💚", "green heart|love"],
    ["💙", "blue heart|love"],
    ["💜", "purple heart|love"],
    ["🖤", "black heart|love"],
    ["🤍", "white heart|love"],
    ["🤎", "brown heart|love"],
    ["💔", "broken heart|love"],
    ["❣️", "heavy heart exclamation mark ornament|love"],
    ["💕", "two hearts|love"],
    ["💞", "revolving hearts|love"],
    ["💓", "beating heart|love"],
    ["💗", "growing heart|love"],
    ["💖", "sparkling heart|love"],
    ["💘", "heart with arrow|love"],
    ["💝", "heart with ribbon|love"],
    ["💟", "heart decoration|love"],
    ["☮️", "peace symbol"],
    ["✝", "latin cross"],
    ["☪️", "star and crescent"],
    ["🕉", "om symbol"],
    ["☯️", "yin yang"],
    ["♈️", "aries"],
    ["♉️", "taurus"],
    ["♊️", "gemini"],
    ["♋️", "cancer"],
    ["♌️", "leo"],
    ["♍️", "virgo"],
    ["♎️", "libra"],
    ["♏️", "scorpius"],
    ["♐️", "sagittarius"],
    ["♑️", "capricorn"],
    ["♒️", "aquarius"],
    ["♓️", "pisces"],
    ["⚛️", "atom symbol"],
    ["🆚", "squared vs"],
    ["🆘", "squared sos"],
    ["🚫", "no entry sign"],
    ["❌", "cross mark"],
    ["⭕", "heavy large circle"],
    ["🛑", "octagonal sign"],
    ["💯", "hundred points symbol"],
    ["‼️", "double exclamation mark"],
    ["⁉️", "exclamation question mark"],
    ["❓", "black question mark ornament"],
    ["❗", "heavy exclamation mark symbol"],
    ["⚠️", "warning sign"],
    ["✅", "white heavy check mark"],
    ["❎", "negative squared cross mark"],
    ["♻️", "black universal recycling symbol"],
    ["💠", "diamond shape with a dot inside"],
    ["Ⓜ️", "circled latin capital letter m"],
    ["💤", "sleeping symbol"],
    ["🌀", "cyclone"],
    ["▶️", "black right-pointing triangle"],
    ["⏸️", "double vertical bar"],
    ["⏩️", "black right-pointing double triangle"],
    ["⏪️", "black left-pointing double triangle"],
    ["⬆", "upwards black arrow"],
    ["⬇", "downwards black arrow"],
    ["⬅", "leftwards black arrow"],
    ["➡️", "black rightwards arrow"],
    ["🔄", "anticlockwise downwards and upwards open circle arrows"],
    ["➕", "heavy plus sign"],
    ["➖", "heavy minus sign"],
    ["✖️", "heavy multiplication x"],
    ["➗", "heavy division sign"],
    ["✔️", "heavy check mark"],
    ["➰", "curly loop"],
    ["🔴", "large red circle"],
    ["🟠", "large orange circle"],
    ["🟡", "large yellow circle"],
    ["🟢", "large green circle"],
    ["🔵", "large blue circle"],
    ["🟣", "large purple circle"],
    ["⚫️", "medium black circle"],
    ["⚪️", "medium white circle"],
    ["🟤", "large brown circle"],
    ["🔺", "up-pointing red triangle"],
    ["🔻", "down-pointing red triangle"],
    ["🔸", "small orange diamond"],
    ["🔹", "small blue diamond"],
    ["🔶", "large orange diamond"],
    ["🔷", "large blue diamond"],
    ["💬", "speech balloon"],
    ["💭", "thought balloon"],
  ],
  [
    ["🏳️", "waving white flag"],
    ["🏴", "waving black flag"],
    ["🏁", "chequered flag"],
    ["🚩", "triangular flag on post"],
    ["🎌", "crossed flags"],
    ["🇮🇳", "india flag|in"],
    ["🇺🇸", "united states flag|us"],
    ["🇬🇧", "united kingdom flag|gb"],
    ["🇨🇦", "canada flag|ca"],
    ["🇦🇺", "australia flag|au"],
    ["🇯🇵", "japan flag|jp"],
    ["🇰🇷", "south korea flag|kr"],
    ["🇨🇳", "china flag|cn"],
    ["🇫🇷", "france flag|fr"],
    ["🇮🇹", "italy flag|it"],
    ["🇩🇪", "germany flag|de"],
    ["🇧🇷", "brazil flag|br"],
    ["🇪🇸", "spain flag|es"],
    ["🇳🇱", "netherlands flag|nl"],
    ["🇸🇬", "singapore flag|sg"],
    ["🇦🇪", "united arab emirates flag|ae"],
    ["🇿🇦", "south africa flag|za"],
    ["🇳🇿", "new zealand flag|nz"],
    ["🇮🇩", "indonesia flag|id"],
    ["🇹🇭", "thailand flag|th"],
    ["🇵🇰", "pakistan flag|pk"],
    ["🇧🇩", "bangladesh flag|bd"],
    ["🇳🇵", "nepal flag|np"],
    ["🇱🇰", "sri lanka flag|lk"],
    ["🇲🇽", "mexico flag|mx"],
    ["🇹🇷", "türkiye flag|tr"],
    ["🇸🇪", "sweden flag|se"],
    ["🇳🇴", "norway flag|no"],
    ["🇩🇰", "denmark flag|dk"],
    ["🇫🇮", "finland flag|fi"],
    ["🇧🇪", "belgium flag|be"],
    ["🇨🇭", "switzerland flag|ch"],
    ["🇵🇱", "poland flag|pl"],
    ["🇵🇹", "portugal flag|pt"],
    ["🇺🇦", "ukraine flag|ua"],
    ["🇷🇺", "russia flag|ru"],
    ["🇦🇷", "argentina flag|ar"],
    ["🇵🇭", "philippines flag|ph"],
    ["🇲🇾", "malaysia flag|my"],
    ["🇻🇳", "vietnam flag|vn"],
    ["🇸🇦", "saudi arabia flag|sa"],
    ["🇪🇬", "egypt flag|eg"],
    ["🇮🇱", "israel flag|il"],
    ["🇬🇷", "greece flag|gr"],
    ["🇮🇪", "ireland flag|ie"],
    ["🇦🇹", "austria flag|at"],
    ["🇳🇬", "nigeria flag|ng"],
    ["🇰🇪", "kenya flag|ke"],
    ["🇨🇴", "colombia flag|co"],
    ["🇨🇱", "chile flag|cl"],
    ["🇵🇪", "peru flag|pe"],
    ["🇹🇼", "taiwan flag|tw"],
    ["🇭🇰", "hong kong sar china flag|hk"],
    ["🇮🇸", "iceland flag|is"],
    ["🇨🇿", "czechia flag|cz"],
    ["🇭🇺", "hungary flag|hu"],
    ["🇷🇴", "romania flag|ro"],
  ],
  [
    ["👋", "waving hand sign"],
    ["🤚", "raised back of hand"],
    ["🖐️", "raised hand with fingers splayed"],
    ["✋", "raised hand"],
    ["🖖", "raised hand with part between middle and ring fingers"],
    ["👌", "ok hand sign"],
    ["🤌", "pinched fingers"],
    ["🤏", "pinching hand"],
    ["✌️", "victory hand"],
    ["🤞", "hand with index and middle fingers crossed"],
    ["🤟", "i love you hand sign"],
    ["🤘", "sign of the horns"],
    ["🤙", "call me hand"],
    ["👈", "white left pointing backhand index"],
    ["👉", "white right pointing backhand index"],
    ["👆", "white up pointing backhand index"],
    ["🖕", "reversed hand with middle finger extended"],
    ["👇", "white down pointing backhand index"],
    ["☝️", "white up pointing index"],
    ["👍", "thumbs up sign|yes like"],
    ["👎", "thumbs down sign"],
    ["✊", "raised fist"],
    ["👊", "fisted hand sign"],
    ["🤛", "left-facing fist"],
    ["🤜", "right-facing fist"],
    ["👏", "clapping hands sign|clap"],
    ["🙌", "person raising both hands in celebration"],
    ["👐", "open hands sign"],
    ["🤲", "palms up together"],
    ["🤝", "handshake"],
    ["🙏", "person with folded hands|pray thanks"],
    ["✍️", "writing hand"],
    ["💅", "nail polish"],
    ["🤳", "selfie"],
    ["💪", "flexed biceps"],
    ["👂", "ear"],
    ["👃", "nose"],
    ["👶", "baby"],
    ["👧", "girl"],
    ["🧒", "child"],
    ["👦", "boy"],
    ["👩", "woman"],
    ["🧑", "adult"],
    ["👨", "man"],
    ["👵", "older woman"],
    ["👴", "older man"],
  ],
];
const entries = library.flat();
const names = new Map(entries);
/** Emoji that take a skin tone. */
const TONED = /\p{Emoji_Modifier_Base}/u;
const toneNames = [
  "Default",
  "Light",
  "Medium light",
  "Medium",
  "Medium dark",
  "Dark",
];
const tones = ["", "🏻", "🏼", "🏽", "🏾", "🏿"];
function read(key: string): string[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data)
      ? data.filter((x) => typeof x === "string" && x.length < 24).slice(0, 36)
      : [];
  } catch {
    return [];
  }
}
export default function EmojiBoard({
  holdMs = 380,
  onSelect,
  onClose,
  className,
  storageKey = "emoji-board.recent",
}: EmojiBoardProps) {
  const [category, tab] = React.useState(1),
    [query, search] = React.useState(""),
    [recent, save] = React.useState<string[]>([]);
  const [expanded, expand] = React.useState(false),
    [tone, setTone] = React.useState(""),
    [tonesOpen, show] = React.useState(false),
    /* The hand being held, and where its tones open. */
    [held, hold] = React.useState<{ base: string; x: number; y: number } | null>(null);
  const root = React.useRef<HTMLElement>(null);
  const box = React.useRef<HTMLDivElement>(null),
    input = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => save(read(storageKey)), [storageKey]);
  React.useEffect(() => {
    box.current?.scrollTo(0, 0);
  }, [category, query]);
  const words = query.trim().toLowerCase();
  const results = words
    ? entries.filter(([char, name]) =>
        words.split(/\s+/).every((w) => name.includes(w) || char.includes(w)),
      )
    : category
      ? library[category - 1]
      : recent.map((x) => [x, names.get(x.replace(/[🏻-🏿]/gu, "")) || x]);
  const columns = expanded ? 8 : 6;
  function pick(x: string) {
    const next = [x, ...recent.filter((c) => c !== x)].slice(0, 36);
    save(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
    onSelect?.(x);
  }
  const { bind, cancel } = useEmojiPress(
    (x) => {
      show(false);
      pick(x);
    },
    holdMs,
    true,
    (el, x) => {
      const base = x.replace(/[🏻-🏿]/gu, "");
      if (!TONED.test(base) || !root.current) return false;
      const panel = root.current.getBoundingClientRect();
      const at = el.getBoundingClientRect();
      const half = Math.min(118, panel.width / 2 - 8);
      const mid = at.left + at.width / 2 - panel.left;
      show(false);
      hold({
        base,
        x: Math.max(half + 8, Math.min(panel.width - half - 8, mid)),
        y: at.top - panel.top,
      });
      return true;
    },
  );
  React.useEffect(() => {
    if (held) root.current?.querySelector<HTMLButtonElement>(".emb-hold button")?.focus();
  }, [held]);
  function change(i: number) {
    cancel();
    tab(i);
    search("");
    show(false);
    hold(null);
  }
  return (
    <section
      ref={root}
      aria-label="Emoji picker"
      className={`emb ${className || ""}`}
      data-wide={expanded}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (held) hold(null);
          else if (tonesOpen) show(false);
          else if (query) search("");
          else onClose?.();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          show(false);
          hold(null);
        }
      }}
    >
      <style>{`
    .emb,.emb *{box-sizing:border-box}
    .emb{--e-ink:#171717;--e-soft:#525252;--e-faint:#737373;--e-face:#ffffff;--e-well:#f2f2f2;--e-line:rgb(0 0 0/.08);--e-hover:rgb(0 0 0/.06);--e-pop:#ffffff;--e-blue:var(--component-accent,#007aff);
      width:min(100%,364px);container-type:inline-size;color:var(--e-soft);background:var(--e-face);border:1px solid var(--e-line);border-radius:22px;font:15px -apple-system,BlinkMacSystemFont,system-ui,sans-serif;box-shadow:0 24px 48px -24px rgb(0 0 0/.28),0 2px 8px rgb(0 0 0/.05);position:relative;transition:width .28s cubic-bezier(.22,1,.36,1)}
    :is(.dark,[data-theme=dark]) .emb{--e-ink:#fafafa;--e-soft:#b5b5b5;--e-faint:#8f8f8f;--e-face:#1c1c1c;--e-well:#2a2a2a;--e-line:rgb(255 255 255/.09);--e-hover:rgb(255 255 255/.09);--e-pop:#2e2e2e;--e-blue:var(--component-accent,#4da3ff);box-shadow:0 24px 48px -20px rgb(0 0 0/.7),inset 0 1px rgb(255 255 255/.05)}
    .emb[data-wide=true]{width:min(100%,486px)}
    .emb button{border:0;color:inherit;background:none;cursor:pointer;padding:0;display:grid;place-items:center;border-radius:10px;transition:background .12s,color .12s,transform .16s;-webkit-tap-highlight-color:transparent;min-width:0}
    .emb button:hover{background:var(--e-hover)}
    .emb button:active{transform:scale(.92)}
    .emb button:focus-visible{outline:2px solid var(--e-blue);outline-offset:-2px}
    .emb svg{width:18px;height:18px;stroke-width:1.8;flex:none}
    .emb nav,.emb-search,.emb-search label,.emb-tones{display:flex;align-items:center}
    .emb-search{gap:6px;padding:12px 12px 8px}
    .emb-search label{flex:1;min-width:0;background:var(--e-well);border-radius:12px;padding:0 10px;height:38px;color:var(--e-faint);gap:8px;transition:box-shadow .15s}
    .emb-search label button{width:24px;height:24px;margin-right:-4px}
    .emb-search label button svg{width:14px;height:14px}
    .emb-search>button{width:38px;height:38px;border-radius:12px;flex:none}
    .emb input{color:var(--e-ink);min-width:0;flex:1;outline:none;background:none;border:0;font:inherit;padding:0;font-size:16px}
    .emb input::placeholder{color:var(--e-faint);opacity:1}
    .emb label:focus-within{box-shadow:0 0 0 2px var(--e-blue)}
    .emb-title{margin:0;padding:4px 16px 6px;font-size:12px;line-height:16px;font-weight:600;color:var(--e-faint)}
    .emb-tones{position:absolute;background:var(--e-pop);padding:5px;border:1px solid var(--e-line);box-shadow:0 12px 28px -10px rgb(0 0 0/.4);border-radius:20px;z-index:2;animation:emb-pop .18s cubic-bezier(.22,1,.36,1)}
    .emb-set{right:10px;top:54px}
    .emb-hold{transform:translate(-50%,calc(-100% - 4px))}
    .emb-tones button{font:normal 23px/1 "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;width:11.4cqw;max-width:37px;height:37px;border-radius:14px}
    .emb-grid{display:grid;align-content:start;padding:0 10px 14px;overflow-y:auto;overscroll-behavior:contain;height:min(82cqw,300px,46dvh);scrollbar-width:none;-webkit-mask:linear-gradient(#000 calc(100% - 26px),transparent);mask:linear-gradient(#000 calc(100% - 26px),transparent)}
    .emb-grid::-webkit-scrollbar{display:none}
    .emb-grid button{font:normal min(8.6cqw,32px)/1 "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;height:min(13.4cqw,49px);border-radius:14px}
    .emb[data-wide=true] .emb-grid button{font-size:min(6.8cqw,32px)}
    .emb-grid button{touch-action:pan-y pinch-zoom;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
    .emb-grid button:hover{transform:scale(1.1)}
    .emb-grid button:active{transform:scale(.94)}
    .emb .emb-grid button.emoji-held{background:var(--e-hover);transform:scale(1.22);z-index:1}
    .emb-grid p{grid-column:1/-1;text-align:center;margin:24% 0 0;font-size:14px;color:var(--e-faint)}
    .emb nav{border-top:1px solid var(--e-line);padding:6px 8px}
    .emb nav button{height:36px;flex:1}
    .emb nav svg{width:min(5.2cqw,19px)}
    .emb button[aria-pressed=true]{color:var(--e-blue);background:color-mix(in srgb,var(--e-blue) 13%,transparent)}
    @keyframes emb-pop{from{opacity:0;scale:.92}}
    @media(prefers-reduced-motion:reduce){.emb,.emb button{transition:none}.emb-tones{animation:none}}
    `}</style>
      <div className="emb-search">
        {onClose && (
          <button type="button" aria-label="Close" title="Close" onClick={onClose}>
            <X />
          </button>
        )}
        <label>
          <Search />
          <input
            ref={input}
            placeholder="Search emoji"
            aria-label="Search emoji"
            value={query}
            onFocus={() => show(false)}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "Enter") {
                e.preventDefault();
                const first = box.current?.querySelector("button");
                if (e.key === "Enter") first?.click();
                else first?.focus();
              }
            }}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                search("");
                input.current?.focus();
              }}
            >
              <X />
            </button>
          )}
        </label>
        <button
          type="button"
          aria-label="Hand skin tone"
          title="Hand skin tone"
          aria-expanded={tonesOpen}
          onClick={() => {
            hold(null);
            show(!tonesOpen);
          }}
        >
          <SmilePlus />
        </button>
        <button
          type="button"
          aria-label="Wide grid"
          title="Wide grid"
          aria-pressed={expanded}
          onClick={() => expand(!expanded)}
        >
          <Grid3x3 />
        </button>
        {tonesOpen && (
          <div className="emb-tones emb-set" role="group" aria-label="Skin tone for every hand">
            {tones.map((t, i) => (
              <button
                type="button"
                key={t}
                aria-pressed={t === tone}
                aria-label={
                  toneNames[i]
                }
                onClick={() => {
                  setTone(t);
                  change(9);
                }}
              >
                👋{t}
              </button>
            ))}
          </div>
        )}
      </div>
      {held && (
        <div
          className="emb-tones emb-hold"
          role="group"
          aria-label="Skin tones"
          style={{ left: held.x, top: held.y }}
        >
          {tones.map((t, i) => {
            const char = t ? held.base.replace("\uFE0F", "") + t : held.base;
            return (
              <button
                type="button"
                key={t}
                aria-label={toneNames[i]}
                onClick={() => {
                  hold(null);
                  pick(char);
                }}
              >
                {char}
              </button>
            );
          })}
        </div>
      )}
      <p className="emb-title" aria-live="polite">
        {words
          ? `${results.length} ${results.length === 1 ? "result" : "results"}`
          : tabs[category]}
      </p>
      <div
        ref={box}
        className="emb-grid"
        onScroll={() => {
          cancel();
          if (held) hold(null);
        }}
        style={{ gridTemplateColumns: `repeat(${columns},1fr)` }}
        onKeyDown={(e) => {
          const step: Record<string, number> = {
            ArrowUp: -columns,
            ArrowDown: columns,
            ArrowLeft: -1,
            ArrowRight: 1,
          };
          if (!step[e.key]) return;
          e.preventDefault();
          const buttons = Array.from(
            e.currentTarget.querySelectorAll("button"),
          );
          const n =
            buttons.indexOf(e.target as HTMLButtonElement) + step[e.key];
          if (n < 0) input.current?.focus();
          else buttons[n]?.focus();
        }}
      >
        {!results.length && (
          <p role="status">
            {words ? "No emoji found" : "Your recent emoji will appear here"}
          </p>
        )}
        {results.map(([x, name]) => {
          const char =
            tone &&
            TONED.test(x) &&
            !/[🏻-🏿]/u.test(x) &&
            (category !== 0 || words)
              ? x.replace("️", "") + tone
              : x;
          return (
            <button
              type="button"
              key={x}
              title={name.split("|")[0]}
              aria-label={name.split("|")[0]}
              {...bind(char)}
            >
              {char}
            </button>
          );
        })}
      </div>
      <nav aria-label="Emoji categories">
        {icons.map((Icon, i) => (
          <button
            type="button"
            key={i}
            title={tabs[i]}
            aria-label={tabs[i]}
            aria-pressed={!words && category === i}
            onClick={() => change(i)}
          >
            <Icon />
          </button>
        ))}
        <button
          type="button"
          aria-label="Next category"
          onClick={() => change((category + 1) % tabs.length)}
        >
          <ChevronsRight />
        </button>
      </nav>
    </section>
  );
}
