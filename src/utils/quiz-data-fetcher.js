import quizDataLocal from '../data/quiz-data.json';

// Cache for development to avoid repeated API calls
let cachedData = null;
let cacheTime = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch quiz data from Google Sheets using OpenSheet API
 * Falls back to local JSON if external data fails or is disabled
 */
export async function fetchQuizData() {
  const config = quizDataLocal.config;
  
  // Return local data if external data is disabled
  if (!config.enableExternalData || !config.sheetUrl || config.sheetUrl === "REPLACE_WITH_YOUR_GOOGLE_SHEET_URL") {
    console.log('📋 Using local quiz data');
    return quizDataLocal;
  }

  // Return cached data if still valid (development mode)
  if (import.meta.env.DEV && cachedData && cacheTime && (Date.now() - cacheTime) < CACHE_DURATION) {
    console.log('📋 Using cached quiz data');
    return cachedData;
  }

  try {
    console.log('📋 Fetching quiz data from Google Sheets...');
    const externalData = await fetchFromGoogleSheets(config.sheetUrl);
    
    // Cache the data for development
    if (import.meta.env.DEV) {
      cachedData = externalData;
      cacheTime = Date.now();
    }
    
    console.log('✅ Successfully loaded external quiz data');
    return externalData;
  } catch (error) {
    console.error('❌ Failed to fetch external data:', error.message);
    
    if (config.fallbackToLocal) {
      console.log('📋 Falling back to local quiz data');
      return quizDataLocal;
    }
    
    throw new Error('Failed to load quiz data and fallback is disabled');
  }
}

/**
 * Fetch data from Google Sheets using OpenSheet API
 */
async function fetchFromGoogleSheets(sheetUrl) {
  const sheetId = extractSheetId(sheetUrl);
  
  if (!sheetId) {
    throw new Error('Invalid Google Sheets URL');
  }

  // Fetch different sheets
  const [questionsData, housesData] = await Promise.all([
    fetchSheetData(sheetId, 'Questions'),
    fetchSheetData(sheetId, 'Houses')
  ]);

  return transformGoogleSheetsData(questionsData, housesData);
}

/**
 * Extract sheet ID from Google Sheets URL
 */
function extractSheetId(url) {
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : null;
}

/**
 * Fetch data from a specific sheet using OpenSheet API
 */
async function fetchSheetData(sheetId, sheetName) {
  const apiUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
  
  const response = await fetch(apiUrl);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch ${sheetName} sheet: ${response.statusText}`);
  }
  
  const csvText = await response.text();
  return parseCSV(csvText);
}

/**
 * Simple CSV parser
 */
function parseCSV(csv) {
  const lines = csv.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
  
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.replace(/"/g, '').trim());
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = values[index] || '';
    });
    return obj;
  });
}

/**
 * Transform Google Sheets data into our quiz format
 */
function transformGoogleSheetsData(questionsData, housesData) {
  // Transform houses data
  const houses = {};
  housesData.forEach(house => {
    const key = house.key.toLowerCase();
    houses[key] = {
      name: house.name,
      crest: house.crest,
      description: house.description,
      color: house.color
    };
  });

  // Group questions by ID and transform
  const questionsMap = {};
  
  questionsData.forEach(row => {
    const questionId = parseInt(row.question_id);
    
    if (!questionsMap[questionId]) {
      questionsMap[questionId] = {
        id: questionId,
        text: row.question_text,
        answers: []
      };
    }
    
    // Add answer if it exists
    if (row.answer_text) {
      questionsMap[questionId].answers.push({
        id: row.answer_id || `${questionId}_${questionsMap[questionId].answers.length + 1}`,
        text: row.answer_text,
        points: {
          gryffindor: parseInt(row.gryffindor_points) || 0,
          hufflepuff: parseInt(row.hufflepuff_points) || 0,
          ravenclaw: parseInt(row.ravenclaw_points) || 0,
          slytherin: parseInt(row.slytherin_points) || 0
        }
      });
    }
  });

  const questions = Object.values(questionsMap).sort((a, b) => a.id - b.id);

  return {
    meta: {
      source: 'google_sheets',
      lastUpdated: new Date().toISOString()
    },
    questions,
    houses,
    config: quizDataLocal.config
  };
}

/**
 * Validate quiz data structure
 */
export function validateQuizData(data) {
  if (!data || !data.questions || !data.houses) {
    throw new Error('Invalid quiz data structure');
  }
  
  if (!Array.isArray(data.questions) || data.questions.length === 0) {
    throw new Error('Quiz must have at least one question');
  }
  
  // Validate each question has answers
  data.questions.forEach((question, index) => {
    if (!question.answers || question.answers.length === 0) {
      throw new Error(`Question ${index + 1} must have answers`);
    }
  });
  
  // Validate houses
  const requiredHouses = ['gryffindor', 'hufflepuff', 'ravenclaw', 'slytherin'];
  requiredHouses.forEach(house => {
    if (!data.houses[house]) {
      throw new Error(`Missing ${house} house data`);
    }
  });
  
  console.log('✅ Quiz data validation passed');
  return true;
}