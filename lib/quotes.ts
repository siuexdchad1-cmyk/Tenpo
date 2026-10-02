export interface Quote {
  text: string;
  author: string;
}

/**
 * Curated high-impact, non-generic quotes frequently trending
 * in aesthetic Instagram reels, deep-work, and discipline edits.
 */
export const TRENDING_REEL_QUOTES: Quote[] = [
  {
    text: "You don't become confident by shouting affirmations in the mirror. You become confident by having a stack of undeniable proof that you are who you say you are.",
    author: "Alex Hormozi",
  },
  {
    text: "Do nothing that is of no use.",
    author: "Miyamoto Musashi",
  },
  {
    text: "You could leave life right now. Let that determine what you do and say and think.",
    author: "Marcus Aurelius",
  },
  {
    text: "We suffer more often in imagination than in reality.",
    author: "Seneca",
  },
  {
    text: "You do not rise to the level of your goals. You fall to the level of your systems.",
    author: "James Clear",
  },
  {
    text: "Don't stop when you're tired. Stop when you're done.",
    author: "David Goggins",
  },
  {
    text: "The work works on you more than you work on it.",
    author: "Alex Hormozi",
  },
  {
    text: "Impatience with actions, patience with results.",
    author: "Naval Ravikant",
  },
  {
    text: "He who has a why to live can bear almost any how.",
    author: "Friedrich Nietzsche",
  },
  {
    text: "Fixation is the way to death. Fluidity is the way to life.",
    author: "Miyamoto Musashi",
  },
  {
    text: "How long are you going to wait before you demand the best for yourself?",
    author: "Epictetus",
  },
  {
    text: "Everything gets easier when you stop expecting it to be easy.",
    author: "Tim Grover",
  },
  {
    text: "Waste no more time arguing about what a good man should be. Be one.",
    author: "Marcus Aurelius",
  },
  {
    text: "It is not that we have a short time to live, but that we waste a lot of it.",
    author: "Seneca",
  },
  {
    text: "Rest at the end, not in the middle.",
    author: "Kobe Bryant",
  },
  {
    text: "Earn with your mind, not your time.",
    author: "Naval Ravikant",
  },
  {
    text: "You have to build calluses on your brain just like you build calluses on your hands.",
    author: "David Goggins",
  },
  {
    text: "No man is free who is not master of himself.",
    author: "Epictetus",
  },
  {
    text: "Talent hits a target no one else can hit; Genius hits a target no one else can see.",
    author: "Arthur Schopenhauer",
  },
  {
    text: "The future belongs to those who learn more skills and combine them in creative ways.",
    author: "Robert Greene",
  },
  {
    text: "Until you make the unconscious conscious, it will direct your life and you will call it fate.",
    author: "Carl Jung",
  },
  {
    text: "Discipline equals freedom.",
    author: "Jocko Willink",
  },
  {
    text: "The soul becomes dyed with the color of its thoughts.",
    author: "Marcus Aurelius",
  },
  {
    text: "Mastering others is strength. Mastering yourself is true power.",
    author: "Lao Tzu",
  },
  {
    text: "If you want to be exceptional, you have to be comfortable doing what normal people consider insane.",
    author: "Alex Hormozi",
  },
  {
    text: "Difficulties strengthen the mind, as labor does the body.",
    author: "Seneca",
  },
  {
    text: "I fear not the man who has practiced 10,000 kicks once, but I fear the man who has practiced one kick 10,000 times.",
    author: "Bruce Lee",
  },
  {
    text: "No price is too high to pay for the privilege of owning yourself.",
    author: "Friedrich Nietzsche",
  },
  {
    text: "Iron rusts from disuse; stagnant water loses its purity; even so does inaction sap the vigors of the mind.",
    author: "Leonardo da Vinci",
  },
  {
    text: "In the midst of chaos, there is also opportunity.",
    author: "Sun Tzu",
  },
  {
    text: "When a person can't find a deep sense of meaning, they distract themselves with pleasure.",
    author: "Viktor Frankl",
  },
  {
    text: "You can't be common, the common man goes nowhere; you have to be uncommon.",
    author: "Herb Brooks",
  },
  {
    text: "The impediment to action advances action. What stands in the way becomes the way.",
    author: "Marcus Aurelius",
  },
  {
    text: "Great minds have purposes, others have wishes.",
    author: "Washington Irving",
  },
  {
    text: "Obsession is a young man's game, and right now, I have work to do.",
    author: "Thomas Shelby",
  },
  {
    text: "The desire for more positive experience is itself a negative experience. And, paradoxically, the acceptance of one's negative experience is itself a positive experience.",
    author: "Mark Manson",
  },
  {
    text: "A warrior does not give up what he loves, he finds the love in what he does.",
    author: "Dan Millman",
  },
  {
    text: "If you are not willing to look like a foolish beginner, you will never become a graceful master.",
    author: "Jordan Peterson",
  },
  {
    text: "If you want to hold a secret from an enemy, never tell it to a friend.",
    author: "Arthur Schopenhauer",
  },
  {
    text: "The single best quality of a winner is that they keep showing up long after the mood they started in has left them.",
    author: "David Goggins",
  },
  {
    text: "Learn the rules like a pro, so you can break them like an artist.",
    author: "Pablo Picasso",
  },
  {
    text: "To enjoy enduring success, we must first learn to endure temporary failure.",
    author: "Napoleon Hill",
  },
  {
    text: "Be tolerant with others and strict with yourself.",
    author: "Marcus Aurelius",
  },
  {
    text: "The man who loves walking will walk further than the man who loves the destination.",
    author: "Japanese Proverb",
  },
];

/**
 * Returns a random quote from the local trending collection.
 */
export function getRandomQuote(): Quote {
  const index = Math.floor(Math.random() * TRENDING_REEL_QUOTES.length);
  return TRENDING_REEL_QUOTES[index];
}

/**
 * Attempts to fetch a live quote from the web (with graceful fallback to local collection).
 */
export async function fetchLiveQuote(): Promise<Quote> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch('https://api.quotable.io/random?tags=inspirational|wisdom|competition|perseverance', {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.content && data.author) {
        return { text: data.content, author: data.author };
      }
    }
  } catch (err) {
    // Silently fall back to offline curated quotes
  }

  return getRandomQuote();
}
