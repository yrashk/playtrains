// What is said in the lands beyond Thailand. Each train has the same everyday lines in its own voice, plus its own stories.
const everyday = (who, more) => {
  const base = {
    friends: 'Five friends are waiting here. Each one will teach us something!', choose: 'The track splits! Left, or right? You choose!', slow: 'I see a friend! Slow down, and stop at the platform.', missed: "Oops, a little too far! Let's back up.",
    more: 'Listen{n}! Our band is growing!', village: 'There is the station! Slow down, and stop.', missing: 'Some friends are still waiting. Follow the golden dots!', star: 'Look, a shooting star! Quick, make a wish!',
    fly: 'Up we go! Look where you want to fly!', soon: 'We will fly as soon as we are out in the open!', landed: 'Back on the rails! That was wonderful{n}!', homeward: 'Time to fly home. I know the way!', rolling: 'Uh-oh! We are rolling backwards! Push the lever up!',
    arrive: 'Here is a station where you can change trains! Stop at the platform.', ...more,
  };
  return Object.fromEntries(Object.entries(base).map(([k, t]) => [who + '_' + k, [who, t]]));
};
export const FAR_CAST = { // [voice, speed, pitch]
  long: ['am_puck', 1.0, 1.08], cedar: ['bf_emma', 0.94, 1.02], blackbear: ['am_fenrir', 0.95, 0.9], otter: ['af_sky', 0.95, 1.2], orca: ['af_bella', 0.86, 0.96], raccoon: ['am_puck', 1.0, 1.24], eagle: ['bm_george', 0.92, 1.06], panda: ['am_fenrir', 0.9, 1.0], monkey: ['af_sky', 1.0, 1.22], crane: ['bf_emma', 0.88, 1.08], tiger: ['bm_george', 0.95, 0.88], dragon: ['am_puck', 0.92, 1.32],
};
export const FAR_GROUPS = { cedar: ['blackbear', 'otter', 'orca', 'raccoon', 'eagle'], long: ['panda', 'monkey', 'crane', 'tiger', 'dragon'] };
export const FAR_LINES = {
  ...everyday('cedar', {
    greet: 'Hello{n}, and welcome to Vancouver Island! I am Cedar, the forest train. Breathe in! It smells like trees and the sea!',
    back: 'Left goes round again. Right goes to the harbour, and the big ship!', wallway: 'Left goes to the salmon river. Right goes up, onto the high wooden bridge! Which way{n}?',
    all: 'Everyone is on board! Now to Cedar Village. Somebody in the bay wants to say hello!', done: 'Look at the water{n}! The orca family is dancing for us, under the northern lights!',
    bye: 'Happy travels{n}! Come back to the forest soon!', swap_thai: 'There is the big ship, with Mali on board! Do you want to sail back to Thailand? Tap the picture!', over_thai: 'Look down! There is warm Thailand!',
    first: 'First Nations people have lived on this island for thousands and thousands of years. This is their home, and we are guests here.',
    salmon: 'See the red fish jumping? Salmon are born in this river. They swim far out into the ocean, and then they smell their way back home!',
    rings: 'Look at the big wooden circles! A tree grows one new ring every year. Count the rings, and you know how old it is!',
    trestle: 'We are going up the trestle! That is a tall bridge made of wood, for trains.', light: 'The lighthouse blinks to tell the ships: careful, there are rocks here!', homes: 'Those little houses float on the water! Would you like to live in a boat house?',
  }),
  blackbear: ['blackbear', 'Hello! I am Black Bear. I love salmon and berries, and in winter I take a very, very long nap. I play the drum!'],
  otter: ['otter', 'Hi hi! I am Sea Otter! When we sleep, we hold hands, so nobody floats away. I shake the bells!'],
  orca: ['orca', 'Hello, little engineer. I am Orca. I live with my mother, my grandmother, and all my family. We each know the same family songs!'],
  raccoon: ['raccoon', 'Psst! I am Raccoon! My hands can feel everything, even in the dark. I play the strings!'],
  eagle: ['eagle', 'Good day! I am Bald Eagle, but I am not bald at all. My feathers are white! From the sky, I can see one tiny fish.'],
  ...everyday('long', {
    greet: 'Nee how{n}! That means hello! I am Long. My name means dragon, and I am very fast! Pull the lever up!',
    back: 'Left goes round again. Right climbs back up to the clouds!', wallway: 'Left goes to the bamboo. Right goes to the Great Wall! Which way{n}?',
    all: 'Everyone is here! Now to the lantern town. The dragon wants to dance!', done: 'Look{n}! The dragon is dancing! It brings good luck to everyone!',
    bye: 'Zeye jyen! That means goodbye! Come back soon{n}!', swap_thai: 'Do you want to drive Mali again? Tap the picture!', over_thai: 'Look down! There is Thailand, warm and green!',
    clouds: 'We are riding above the clouds! They are made of tiny, tiny drops of water.', wall: 'This is the Great Wall! People built it by hand, stone by stone, for hundreds and hundreds of years.',
    bamboo: 'Bamboo looks like a tree, but it is a grass! Some kinds grow taller than you in just one week.', tea: 'See the green steps on the hill? Those are tea bushes. Tea is a leaf!',
    signs: 'Look at the signs! In Chinese, the word for tree looks like a tree. Two trees make a wood!', count: 'Let us count the lanterns! Ee, are, sahn, suh, woo! One, two, three, four, five!',
  }),
  panda: ['panda', 'Nee how! I am Panda. I eat bamboo all day long, even lying down! I brought my big drum. Boom!'],
  monkey: ['monkey', 'Hee hee! I am Golden Monkey! My mountains are snowy, so my golden coat is thick and warm. I play the strings!'],
  crane: ['crane', 'Good day. I am Crane, with a little red cap. When cranes are happy, they dance! I play the flute.'],
  tiger: ['tiger', 'Hello, I am Tiger! No two tigers have the same stripes, just like your fingertips! Here is my gong.'],
  dragon: ['dragon', 'I am Little Dragon! In China, dragons are kind. We bring the rain, and good luck! My cymbals go ching!'],
};
