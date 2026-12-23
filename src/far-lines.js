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
  long: ['am_puck', 1.0, 1.08], sunny: ['af_heart', 1.02, 1.04], sealion: ['am_michael', 0.95, 1.04], pelican: ['bm_lewis', 0.94, 1.0], roadrunner: ['am_puck', 1.12, 1.2], grizzly: ['am_onyx', 0.94, 0.96], hummingbird: ['af_nicole', 1.12, 1.26], cedar: ['bf_emma', 0.94, 1.02], blackbear: ['am_fenrir', 0.95, 0.9], otter: ['af_sky', 0.95, 1.2], orca: ['af_bella', 0.86, 0.96], raccoon: ['am_puck', 1.0, 1.24], eagle: ['bm_george', 0.92, 1.06], panda: ['am_fenrir', 0.9, 1.0], monkey: ['af_sky', 1.0, 1.22], crane: ['bf_emma', 0.88, 1.08], tiger: ['bm_george', 0.95, 0.88], dragon: ['am_puck', 0.92, 1.32],
};
export const FAR_GROUPS = { sunny: ['sealion', 'pelican', 'roadrunner', 'grizzly', 'hummingbird'], cedar: ['blackbear', 'otter', 'orca', 'raccoon', 'eagle'], long: ['panda', 'monkey', 'crane', 'tiger', 'dragon'] };
export const FAR_LINES = {
  ...everyday('sunny', {
    greet: 'Hey hey{n}! I am Sunny, the coast train! Welcome to California! Hold on to your hat, we are going over the big red bridge!',
    back: 'Left goes to the pier, with the big wheel! Right goes over the red bridge again!', wallway: 'Left goes through the orange flowers. Right goes to the desert! Which way{n}?',
    all: 'Everybody is here! Now to the station. The big wheel is waiting for us!', done: 'Look at the big wheel{n}! All the lights are on. And shooting stars! Make a wish!',
    bye: 'Bye bye{n}! Keep on shining!', swap_canada: 'There is Cedar! Do you want to go back to the big forest? Tap the picture!', over_canada: 'Look down! There is Vancouver Island, with the tall forest!',
    redwood: 'These trees are redwoods. They are the tallest trees in the whole world! Taller than a house on top of a house on top of a house!',
    fog: 'Where did the bridge go? It is hiding in the fog! Fog is a cloud that came down to sit on the sea.',
    wobble: 'Wibble wobble! Sometimes the ground here shakes a little. That is an earthquake. These houses can bend and wiggle, so they stay safe!',
    dipper: 'Look at the stars! Seven of them make a giant spoon. It is called the Big Dipper!', poppy: 'So many orange flowers! They are poppies. At night they close, and they go to sleep, just like you!',
    lions: 'Do you hear barking? Those are not dogs. Those are sea lions! They love to sleep in the sun, all in one big pile.',
  }),
  sealion: ['sealion', 'Arf arf! I am Sea Lion! I sleep in the sun all day, on top of my friends. I play the drum!'],
  pelican: ['pelican', 'Good day! I am Pelican. My beak is a big fishing net! It holds more than my tummy does.'],
  roadrunner: ['roadrunner', 'Beep beep! I am Roadrunner! I can fly, but I like running much, much better. I shake the shakers!'],
  grizzly: ['grizzly', 'Hello, my friend. I am Grizzly Bear. My picture is on the flag of California! Look for it at the station.'],
  hummingbird: ['hummingbird', 'Hi hi hi! I am Hummingbird! My wings go so fast that they hum. And I am the only bird that can fly backwards!'],
  ...everyday('cedar', {
    greet: 'Hello{n}, and welcome to Vancouver Island! I am Cedar, the forest train. Breathe in! It smells like trees and the sea!',
    back: 'Left goes round again. Right goes to the harbour, and the big ship!', wallway: 'Left goes to the salmon river. Right goes up, onto the high wooden bridge! Which way{n}?',
    coast: 'Left goes home to the village. Right follows the sea to California, where it is warm and sunny!', swap_california: 'That silver train is Sunny, from California! Do you want to drive Sunny down the coast? Tap the picture!', over_california: 'Look down! There is California, and a big red bridge!',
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
