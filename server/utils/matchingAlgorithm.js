
// ============================================
// MATCHING CONFIGURATION
// ============================================

const MATCH_WEIGHTS = {
  title: 40,
  category: 25,
  location: 20,
  description: 15,
};

const MIN_MATCH_SCORE = 50;
const MAX_MATCH_RESULTS = 10;

// Common words that do not contribute much
// to item similarity

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'is',
  'was',
  'were',
  'are',
  'of',
  'in',
  'on',
  'at',
  'to',
  'and',
  'or',
  'it',
  'this',
  'that',
  'my',
  'i',
  'have',
  'has',
  'with',
  'for',
  'from',
  'near',
  'lost',
  'found',
]);

// ============================================
// NORMALIZE TEXT
// ============================================

const normalizeText = (text) => {
  if (typeof text !== 'string') {
    return '';
  }

  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

// ============================================
// TOKENIZE TEXT
// ============================================

const tokenizeText = (text) => {
  const normalized = normalizeText(text);

  if (!normalized) {
    return [];
  }

  return [
    ...new Set(
      normalized
        .split(' ')
        .filter(
          (word) =>
            word.length > 0 &&
            !STOP_WORDS.has(word)
        )
    ),
  ];
};

// ============================================
// CALCULATE TEXT SIMILARITY
// Using the Dice similarity coefficient
// Returns a value between 0 and 1
// ============================================

const calculateTextSimilarity = (text1, text2) => {
  const normalized1 = normalizeText(text1);
  const normalized2 = normalizeText(text2);

  // Missing text should not receive points
  if (!normalized1 || !normalized2) {
    return 0;
  }

  const words1 = tokenizeText(normalized1);
  const words2 = tokenizeText(normalized2);

  if (words1.length === 0 || words2.length === 0) {
    return 0;
  }

  // Count common words
  const wordSet2 = new Set(words2);

  const commonWords = words1.filter(
    (word) => wordSet2.has(word)
  );

  // Dice similarity formula
  const similarity =
    (2 * commonWords.length) /
    (words1.length + words2.length);

  return similarity;
};

// ============================================
// CALCULATE CATEGORY SIMILARITY
// ============================================

const calculateCategorySimilarity = (
  category1,
  category2
) => {
  const first = normalizeText(category1);
  const second = normalizeText(category2);

  if (!first || !second) {
    return 0;
  }

  return first === second ? 1 : 0;
};

// ============================================
// CALCULATE OVERALL MATCH SCORE
// Returns an integer between 0 and 100
// ============================================

const calculateMatchScore = (item1, item2) => {
  if (!item1 || !item2) {
    return 0;
  }

  // Title similarity: maximum 40 points
  const titleScore =
    calculateTextSimilarity(
      item1.title,
      item2.title
    ) * MATCH_WEIGHTS.title;

  // Category similarity: maximum 25 points
  const categoryScore =
    calculateCategorySimilarity(
      item1.category,
      item2.category
    ) * MATCH_WEIGHTS.category;

  // Location similarity: maximum 20 points
  const locationScore =
    calculateTextSimilarity(
      item1.location,
      item2.location
    ) * MATCH_WEIGHTS.location;

  // Description similarity: maximum 15 points
  const descriptionScore =
    calculateTextSimilarity(
      item1.description,
      item2.description
    ) * MATCH_WEIGHTS.description;

  // Calculate final score
  const totalScore =
    titleScore +
    categoryScore +
    locationScore +
    descriptionScore;

  return Math.min(
    100,
    Math.max(0, Math.round(totalScore))
  );
};

// ============================================
// GET MATCH LEVEL
// ============================================

const getMatchLevel = (score) => {
  if (score >= 85) {
    return 'Excellent Match';
  }

  if (score >= 70) {
    return 'Strong Match';
  }

  if (score >= 50) {
    return 'Possible Match';
  }

  return 'Low Match';
};

// ============================================
// FIND MATCHING ITEMS
// ============================================

const findMatchingItems = (
  sourceItem,
  candidateItems = [],
  minimumScore = MIN_MATCH_SCORE,
  limit = MAX_MATCH_RESULTS
) => {
  if (
    !sourceItem ||
    !Array.isArray(candidateItems) ||
    !['lost', 'found'].includes(sourceItem.type)
  ) {
    return [];
  }

  // Do not search for completed items
  if (
    ['verified', 'returned'].includes(sourceItem.status)
  ) {
    return [];
  }

  const matches = candidateItems

    // Remove invalid candidates
    .filter((candidate) => {
      if (!candidate) {
        return false;
      }

      // Prevent matching an item with itself
      if (
        sourceItem._id &&
        candidate._id &&
        sourceItem._id.toString() ===
          candidate._id.toString()
      ) {
        return false;
      }

      // Match lost items only with found items
      // and found items only with lost items
      const oppositeType =
        sourceItem.type === 'lost'
          ? 'found'
          : 'lost';

      if (candidate.type !== oppositeType) {
        return false;
      }

      // Exclude completed items
      if (
        ['verified', 'returned'].includes(
          candidate.status
        )
      ) {
        return false;
      }

      return true;
    })

    // Calculate match scores
    .map((candidate) => {
      const matchScore = calculateMatchScore(
        sourceItem,
        candidate
      );

      return {
        item: candidate,
        matchScore,
        matchLevel: getMatchLevel(matchScore),
      };
    })

    // Remove weak matches
    .filter(
      (match) => match.matchScore >= minimumScore
    )

    // Sort highest scores first
    .sort(
      (a, b) => b.matchScore - a.matchScore
    )

    // Return only the best results
    .slice(0, limit);

  return matches;
};

module.exports = {
  MATCH_WEIGHTS,
  MIN_MATCH_SCORE,
  MAX_MATCH_RESULTS,
  normalizeText,
  tokenizeText,
  calculateTextSimilarity,
  calculateCategorySimilarity,
  calculateMatchScore,
  getMatchLevel,
  findMatchingItems,
};
