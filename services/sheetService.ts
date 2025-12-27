
import { UserProfile } from '../types';

// ==========================================
// GOOGLE SHEETS SETUP INSTRUCTIONS
// ==========================================
// 1. Go to https://sheets.google.com and create a new sheet.
// 2. Go to Extensions > Apps Script.
// 3. Delete any code in the editor and paste the code below:
/*
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  try {
    var data = JSON.parse(e.postData.contents);
    var row = [new Date(), data.name, data.phone, data.exam, data.examDate, data.coachingInterest];
    sheet.appendRow(row);
    return ContentService.createTextOutput(JSON.stringify({"result":"success"})).setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({"result":"error", "error": err})).setMimeType(ContentService.MimeType.JSON);
  }
}
*/
// 4. Click "Deploy" > "New deployment".
// 5. Select type: "Web app".
// 6. Description: "Learncrew API".
// 7. Execute as: "Me".
// 8. Who has access: "Anyone" (Important!).
// 9. Click "Deploy".
// 10. Copy the "Web app URL" and paste it into the SCRIPT_URL variable below.
// ==========================================

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx_PLACEHOLDER_YOUR_SCRIPT_ID_HERE/exec'; 

export const submitRegistrationToSheet = async (user: UserProfile): Promise<void> => {
  // If the URL is the placeholder, we skip silently or with a helpful info log only once
  if (SCRIPT_URL.includes('PLACEHOLDER')) {
    console.info("💡 Google Sheet integration is not configured. Check services/sheetService.ts for instructions.");
    return;
  }

  try {
    await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: user.name,
        phone: user.phone,
        exam: user.exam,
        examDate: user.examDate,
        coachingInterest: user.coachingInterest ? 'Yes' : 'No'
      })
    });
    console.log("Data submitted to sheets");
  } catch (error) {
    console.error("Error submitting to Google Sheet", error);
  }
};
