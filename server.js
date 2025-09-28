const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static('.')); // Serve static files from current directory

// Ensure downvotes file exists
const downvotesFile = 'data/downvoted_words.txt';
if (!fs.existsSync(downvotesFile)) {
    fs.writeFileSync(downvotesFile, '# Downvoted Words \n');
}

// Cache for word lists to avoid reading files repeatedly
let wordListCache = {
    allSecretWords: null,
    possibleWords: null,
    downvotedWords: null,
    lastDownvoteUpdate: 0
};

function initializeWordListCache() {
    
    try {
        // Load all secret words
        const wordsContent = fs.readFileSync('data/words.txt', 'utf8');
        wordListCache.allSecretWords = wordsContent.split('\n')
            .map(word => word.trim().toLowerCase())
            .filter(word => word.length === 5);

        // Load all possible words
        wordListCache.possibleWords = wordsContent.split('\n')
            .map(word => word.trim().toLowerCase())
            .filter(word => word.length === 5);

        // Load downvoted words
        const content = fs.readFileSync(downvotesFile, 'utf8');
        const lines = content.split('\n')
            .map(line => line.trim().toLowerCase())
            .filter(line => line && !line.startsWith('#'));
        wordListCache.downvotedWords = new Set(lines);
    } catch (error) {
        console.error('Error loading words:', error);
        throw error;
    }
}


// Function to refresh downvoted words cache
function refreshCache() {

    // Remove all downvoted words from the possible words cache
    wordListCache.possibleWords = Array.from(wordListCache.possibleWords).filter(word => !wordListCache.downvotedWords.has(word));
    wordListCache.allSecretWords = Array.from(wordListCache.allSecretWords).filter(word => !wordListCache.downvotedWords.has(word));

    console.log(`Refreshed downvoted words cache: ${wordListCache.downvotedWords.size} words excluded`);
    return wordListCache.downvotedWords;
}


// Function to get available secret words (excluding downvoted)
function getAvailableSecretWords() {
    if (wordListCache.allSecretWords === null) {
        initializeWordListCache();
    }
    return wordListCache.allSecretWords;
}


// Function to get possible words for validation (includes downvoted words for validation)
function getPossibleWords() {
    if (wordListCache.possibleWords === null) {
        initializeWordListCache();
    }
    return wordListCache.possibleWords;
}

// API endpoint to save downvoted words
app.post('/api/downvote', (req, res) => {
    try {
        const { word } = req.body;
        
        if (!word) {
            return res.status(400).json({ error: 'Word is required' });
        }
        
        const logEntry = `${word.toLowerCase()}\n`;
        
        fs.appendFile(downvotesFile, logEntry, (err) => {
            if (err) {
                console.error('Error saving downvote:', err);
                res.status(500).json({ error: 'Failed to save downvote' });
            } else {
                console.log(`Downvoted word saved: ${word}`);
                
                // Refresh the downvoted words cache immediately
                refreshCache();
                
                res.json({ success: true, word: word });
            }
        });

        wordListCache.lastDownvoteUpdate = Date.now();
        refreshCache();
        
    } catch (error) {
        console.error('Error processing downvote:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});



// API endpoint to get a new secret word
app.get('/api/secret-word', (req, res) => {
    try {
        const availableWords = getAvailableSecretWords();
        
        if (availableWords.length === 0) {
            return res.status(500).json({ error: 'No words available for selection' });
        }
        
        const randomIndex = Math.floor(Math.random() * availableWords.length);
        const secretWord = availableWords[randomIndex];
        
        console.log(`Selected secret word: xxxxx (from ${availableWords.length} available words)`);
        
        res.json({
            word: secretWord,
            totalAvailable: availableWords.length
        });
        
    } catch (error) {
        console.error('Error selecting secret word:', error);
        res.status(500).json({ error: 'Failed to select secret word' });
    }
});

// API endpoint to validate a word
app.post('/api/validate-word', (req, res) => {
    try {
        const { word } = req.body;
        
        if (!word) {
            return res.status(400).json({ error: 'Word is required' });
        }
        
        const normalizedWord = word.trim().toLowerCase();
        
        if (normalizedWord.length !== 5) {
            return res.json({ valid: false, reason: 'Word must be 5 letters' });
        }
        
        const possibleWords = getPossibleWords();
        const isValid = possibleWords.includes(normalizedWord);
        
        console.log(`Word validation: "${normalizedWord}" = ${isValid}`);
        
        res.json({
            valid: isValid,
            word: normalizedWord,
            reason: isValid ? 'Valid word' : 'Word not found in dictionary'
        });
        
    } catch (error) {
        console.error('Error validating word:', error);
        res.status(500).json({ error: 'Failed to validate word' });
    }
});

// Serve the main game
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🐢 TURTLE Game Server running on http://localhost:${PORT}`);
    console.log(`📊 API Endpoints:`);
    console.log(`   POST /api/downvote - Save downvoted word`);
    console.log(`   GET  /api/secret-word - Get new secret word`);
    console.log(`   POST /api/validate-word - Validate word`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down TURTLE server...');
    process.exit(0);
});
