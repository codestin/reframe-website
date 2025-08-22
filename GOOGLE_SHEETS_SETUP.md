# 📋 Google Sheets Quiz Setup Guide

## Step 1: Create Your Google Sheet

1. **Create a new Google Sheet** at [sheets.google.com](https://sheets.google.com)
2. **Name it** "Hogwarts House Quiz Data" (or whatever you prefer)
3. **Create 2 tabs** with these exact names:
   - `Questions`
   - `Houses`

## Step 2: Set Up the Questions Tab

Create columns with these exact headers in the `Questions` tab:

| question_id | question_text | answer_id | answer_text | gryffindor_points | hufflepuff_points | ravenclaw_points | slytherin_points |
|-------------|---------------|-----------|-------------|-------------------|-------------------|------------------|------------------|
| 1 | You're walking alone at night and hear someone crying for help from a dark alley. What do you do? | a | Immediately rush to help without hesitation | 3 | 1 | 0 | 0 |
| 1 | You're walking alone at night and hear someone crying for help from a dark alley. What do you do? | b | Call for backup first, then carefully investigate | 0 | 0 | 3 | 1 |
| 1 | You're walking alone at night and hear someone crying for help from a dark alley. What do you do? | c | Try to help from a distance and get authorities involved | 0 | 3 | 1 | 0 |
| 1 | You're walking alone at night and hear someone crying for help from a dark alley. What do you do? | d | Assess if it could be a trap before deciding | 0 | 0 | 2 | 3 |
| 2 | In a group project, what role do you naturally take? | a | The leader who delegates and motivates everyone | 3 | 0 | 0 | 2 |

*Continue this pattern for all your questions...*

**Important Notes:**
- Each **question** gets multiple rows (one for each answer option)
- **question_id** groups answers together (1, 2, 3, etc.)
- **answer_id** can be a, b, c, d or any unique identifier
- **Points** should be numbers (0-3 typically)

## Step 3: Set Up the Houses Tab

Create columns with these exact headers in the `Houses` tab:

| key | name | crest | description | color |
|-----|------|-------|-------------|--------|
| gryffindor | Gryffindor | 🦁 | You belong in Gryffindor! You are brave, daring, and chivalrous. You stand up for what's right and aren't afraid to face challenges head-on. Your courage and determination inspire others to be their best selves. | #740001 |
| hufflepuff | Hufflepuff | 🦡 | You belong in Hufflepuff! You are loyal, patient, and hardworking. You value fairness and kindness above all else. Your dedication and empathy make you a trusted friend and valuable team member. | #ffdb00 |
| ravenclaw | Ravenclaw | 🦅 | You belong in Ravenclaw! You are intelligent, wise, and creative. You love learning and solving complex problems. Your analytical mind and thirst for knowledge help you see solutions others might miss. | #0e1a40 |
| slytherin | Slytherin | 🐍 | You belong in Slytherin! You are ambitious, cunning, and resourceful. You know what you want and how to get it. Your determination and strategic thinking help you achieve your goals. | #1a472a |

## Step 4: Make Your Sheet Public

1. **Click "Share"** in the top-right corner
2. **Click "Change to anyone with the link"**
3. **Set permissions to "Viewer"**
4. **Copy the link** - it should look like:
   ```
   https://docs.google.com/spreadsheets/d/1AbC123XyZ.../edit#gid=0
   ```

## Step 5: Enable External Data in Your Quiz

1. **Open** `src/data/quiz-data.json`
2. **Replace the sheetUrl** with your Google Sheets link:
   ```json
   {
     "config": {
       "sheetUrl": "YOUR_GOOGLE_SHEET_URL_HERE",
       "enableExternalData": true,
       "fallbackToLocal": true
     }
   }
   ```
3. **Set enableExternalData to true**

## Step 6: Test and Deploy

1. **Test locally** - your quiz should now pull from Google Sheets
2. **Deploy to Netlify** (recommended hosting):
   - Connect your GitHub repo
   - Netlify will auto-detect Astro and build correctly
   - Enable webhooks for auto-updates when you change the sheet

## 🎯 Benefits of This Setup

- ✅ **Edit quiz questions** directly in Google Sheets
- ✅ **No coding required** for content changes
- ✅ **Automatic fallback** to local data if sheets are unavailable
- ✅ **Build-time data fetching** for fast static sites
- ✅ **Webhook integration** possible for auto-rebuilds

## 🔧 Troubleshooting

**"Failed to fetch data"**: Make sure your sheet is public and the URL is correct
**"Invalid quiz data structure"**: Check that your column headers match exactly
**"Build fails"**: Check the console logs - validation errors will be shown

---

## Example Google Sheets Template

You can copy this template: [Make a copy of our template](https://docs.google.com/spreadsheets/d/EXAMPLE/copy)

*Note: Replace EXAMPLE with an actual template sheet ID once created*