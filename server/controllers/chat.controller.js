const Test = require('../models/Test');
const Lab = require('../models/Lab');
const Message = require('../models/Message');
const mongoose = require('mongoose');

/**
 * Process AI Chatbot message
 * POST /api/chat
 */
exports.processMessage = async (req, res, next) => {
  try {
    const { message, language = 'en' } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const msg = message.toLowerCase().trim();
    const apiKey = process.env.GEMINI_API_KEY;

    // Fetch tests and labs dynamically from database to enrich chatbot context
    const allTests = await Test.find({}, 'name slug category description preparation turnaroundTime sampleType');
    const allLabs = await Lab.find({ isApproved: true }, 'name address');

    // 1. If Gemini API key is configured, use Gemini
    if (apiKey) {
      try {
        const systemPrompt = `You are a helpful and professional clinical laboratory assistant AI on our booking platform.
The user is speaking in language: ${language} (en = English, si = Sinhala/Sinhalese, ta = Tamil). Respond in the SAME language.

Here is our live available test catalog on the platform:
${JSON.stringify(allTests.map(t => ({
  name: t.name,
  category: t.category,
  preparation: t.preparation,
  turnaround: t.turnaroundTime,
  sample: t.sampleType,
  bookingLink: `/book/${t._id}`
})))}

Here are our diagnostics laboratory partners:
${JSON.stringify(allLabs.map(l => ({ name: l.name, address: l.address })))}

General rules for booking on our platform:
1. Walk-in appointments vs Home Sample Collection: Patients can choose to walk in or have sample collected at home.
2. Home collection agents: Dispatched for home sample collection and can be tracked live on a map under '/track/:bookingId'.
3. Family profiles: Patients can add and manage family profiles (e.g. Mother, Father, Child) in Checkout Step 2 and book tests on their behalf.
4. Report Security: Report views are secured by a 6-digit OTP code sent to the simulated notification tray. Downloading report PDFs requires confirming their NIC or Phone number.
5. Online payments are made securely using PayHere signatures.

Respond nicely and concisely (under 4 sentences). Keep your tone caring and medical.`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: message }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] }
          })
        });

        if (response.ok) {
          const data = await response.json();
          if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
            const reply = data.candidates[0].content.parts[0].text;
            return res.json({ success: true, reply, source: 'gemini' });
          }
        }
      } catch (geminiError) {
        console.error('Gemini API call failed, falling back to local NLP rules engine:', geminiError.message);
      }
    }

    // 2. Local Fallback rules-based NLP engine
    let reply = '';
    const isFasting = /fasting|prep|guideline|sūdanam|නිරාහාර|නිරාහාරව|උපදෙස්|உபவாசம்|தயாரிப்பு/i.test(msg);
    const isListTests = /tests|list|catalog|available|පරීක්ෂණ|ලබා ගත|පවතී|සොයා|சோதனைகள்|பட்டியல்/i.test(msg);
    const isListLabs = /labs|laboratory|partners|ලැබ්|ආයතන|රසායනාගාර|ஆய்வகங்கள்|ஆய்வகம்/i.test(msg);
    const isFamily = /family|member|child|mother|father|parent|පවුල|සමාජික|නෑදෑ|குடும்ப/i.test(msg);
    const isReports = /report|download|pdf|otp|mfa|security|lock|password|වාර්තා|බාගත|ලබාගන්න|අංකය|அறிக்கை|பதிவிறக்க/i.test(msg);
    const isTracking = /agent|track|map|live|dispatch|collect|සිතියම|නිරීක්ෂණය|සාම්පල|සජීවී|கண்காணிக்க|வரைபடம்/i.test(msg);

    if (isFasting) {
      // Find tests requiring preparation or search if specific test is mentioned
      const matchedTests = [];
      for (const t of allTests) {
        if (msg.includes(t.name.toLowerCase()) || msg.includes(t.slug.replace('-', ' ').toLowerCase())) {
          matchedTests.push(t);
        }
      }

      if (matchedTests.length > 0) {
        if (language === 'si') {
          reply = `ඔබ ඇසූ පරීක්ෂණ සඳහා සූදානම් වීමේ උපදෙස් මෙන්න:\n` + 
            matchedTests.map(t => `• **${t.name}**: ${t.preparation}`).join('\n');
        } else if (language === 'ta') {
          reply = `நீங்கள் கேட்ட சோதனைகளுக்கான தயாரிப்பு வழிகாட்டி இதோ:\n` + 
            matchedTests.map(t => `• **${t.name}**: ${t.preparation}`).join('\n');
        } else {
          reply = `Here are the preparation guidelines for the requested tests:\n` + 
            matchedTests.map(t => `• **${t.name}**: ${t.preparation}`).join('\n');
        }
      } else {
        if (language === 'si') {
          reply = `පොදු උපදෙස්: Fasting Blood Sugar (FBS) හෝ Lipid Profile (Cholesterol) වැනි පරීක්ෂණ සඳහා සාම්පල ලබා ගැනීමට පෙර පැය 8-12 ක් නිරාහාරව සිටිය යුතුය. සාමාන්‍ය ජලය පමණක් පානය කිරීමට අවසර ඇත. වෙනත් පරීක්ෂණ සඳහා විශේෂ සූදානමක් අවශ්‍ය නොවේ.`;
        } else if (language === 'ta') {
          reply = `பொதுவான தயாரிப்பு: Fasting Blood Sugar (FBS) அல்லது Lipid Profile (Cholesterol) போன்ற சோதனைகளுக்கு, மாதிரி சேகரிப்பதற்கு 8 முதல் 12 மணிநேரத்திற்கு முன்பே உபவாசம் இருக்க வேண்டும். சாதாரண தண்ணீர் மட்டுமே குடிக்கலாம். பிற சோதனைகளுக்கு சிறப்பு தயாரிப்புகள் தேவையில்லை.`;
        } else {
          reply = `General preparation: For Fasting Blood Sugar (FBS) or Lipid Profile (Cholesterol) tests, you should fast for 8-12 hours prior to sample collection. Only plain water is allowed. Other tests generally do not require special preparation.`;
        }
      }
    } else if (isListTests) {
      const topTests = allTests.slice(0, 5);
      if (language === 'si') {
        reply = `අපගේ පද්ධතිය හරහා වෙන්කරවා ගත හැකි ජනප්‍රිය පරීක්ෂණ කිහිපයක් මෙන්න:\n` +
          topTests.map(t => `• **${t.name}** (${t.category}) - ප්‍රතිඵල ලැබීමට ගතවන කාලය: ${t.turnaroundTime}`).join('\n') +
          `\n\nසියලුම පරීක්ෂණ නැරඹීමට මෙනුවෙන් 'පරීක්ෂණ' පිටුවට පිවිසෙන්න.`;
      } else if (language === 'ta') {
        reply = `எங்கள் தளம் மூலம் பதிவு செய்யக்கூடிய சில பிரபலமான சோதனைகள் இதோ:\n` +
          topTests.map(t => `• **${t.name}** (${t.category}) - முடிவுகள் கிடைக்க எடுக்கும் நேரம்: ${t.turnaroundTime}`).join('\n') +
          `\n\nஅனைத்து சோதனைகளையும் காண மெனுவில் உள்ள 'சோதனைகள்' பக்கத்திற்குச் செல்லவும்.`;
      } else {
        reply = `Here are some of the popular tests available on our platform:\n` +
          topTests.map(t => `• **${t.name}** (${t.category}) - Turnaround Time: ${t.turnaroundTime}`).join('\n') +
          `\n\nVisit the 'Tests' page in the navbar to view all catalog entries.`;
      }
    } else if (isListLabs) {
      if (language === 'si') {
        reply = `අපගේ ලියාපදිංචි සායනික රසායනාගාර හවුල්කරුවන් මෙන්න:\n` +
          allLabs.map(l => `• **${l.name}** (${l.address})`).join('\n') +
          `\n\nඔවුන්ගේ සේවාවන් සසඳා බලා පහසුවෙන්ම ඇණවුම් කළ හැක.`;
      } else if (language === 'ta') {
        reply = `எங்கள் அங்கீகரிக்கப்பட்ட மருத்துவ ஆய்வக கூட்டாளர்கள் இதோ:\n` +
          allLabs.map(l => `• **${l.name}** (${l.address})`).join('\n') +
          `\n\nஅவர்களின் விலைகளை ஒப்பிட்டு நீங்கள் எளிதாக பதிவு செய்ய முடியும்.`;
      } else {
        reply = `Here are our registered laboratory partners:\n` +
          allLabs.map(l => `• **${l.name}** (${l.address})`).join('\n') +
          `\n\nYou can compare prices and select your preferred laboratory during booking.`;
      }
    } else if (isFamily) {
      if (language === 'si') {
        reply = `ඔබගේ පවුලේ සාමාජිකයින් (මව, පියා, දරුවන්) වෙනුවෙන් පරීක්ෂණ ඇණවුම් කිරීමට: වෙන්කරවා ගැනීමේ පියවර 2 (Step 2: Collection & Details) හිදී 'Manage Family' ක්ලික් කර නව සාමාජිකයන් ඇතුළත් කරන්න. ඉන්පසු ලැයිස්තුවෙන් අදාළ සාමාජිකයා තෝරා ඇණවුම සම්පූර්ණ කරන්න.`;
      } else if (language === 'ta') {
        reply = `உங்கள் குடும்ப உறுப்பினர்களுக்காக (தாய், தந்தை, குழந்தைகள்) சோதனை பதிவு செய்ய: செக்அவுட் படி 2 (Step 2: Collection & Details) இல் 'Manage Family' என்பதைக் கிளிக் செய்து உறுப்பினரைச் சேர்க்கவும். பின்னர் பட்டியலிலிருந்து பொருத்தமான உறுப்பினரைத் தேர்ந்தெடுத்து ஆர்டரை முடிக்கவும்.`;
      } else {
        reply = `To book tests for family members: In Checkout Step 2 (Collection & Details), click 'Manage Family' to add your family members (e.g. Mother, Father, Child). Then select the patient name from the list before placing the booking.`;
      }
    } else if (isReports) {
      if (language === 'si') {
        reply = `වාර්තා වල ආරක්‍ෂාව සහ පෞද්ගලිකත්වය සහතික කිරීම සඳහා: ඔබගේ පාලක පුවරුවෙන් (Dashboard) වාර්තාවක් නැරඹීමට පෙර ඔබගේ Notification Tray එකට ඉලක්කම් 6ක OTP කේතයක් ලැබෙනු ඇත. PDF බාගත කිරීමට ඔබගේ ලියාපදිංචි ජංගම දුරකථන අංකය හෝ හැඳුනුම්පත් අංකය ඇතුළත් කළ යුතුය.`;
      } else if (language === 'ta') {
        reply = `அறிக்கைகளின் பாதுகாப்பு மற்றும் தனியுரிமைக்காக: உங்கள் நோயாளி டாஷ்போர்டில் இருந்து அறிக்கையைப் பார்க்க, உங்கள் அறிவிப்புப் பெட்டிக்கு 6 இலக்க OTP குறியீடு அனுப்பப்படும். PDF கோப்பைப் பதிவிறக்க உங்கள் பதிவுசெய்யப்பட்ட தொலைபேசி எண் அல்லது NIC எண்ணை உள்ளிட வேண்டும்.`;
      } else {
        reply = `For report security and medical record privacy: To open a released test report, a 6-digit MFA OTP is sent to your screen outbox tray. Downloading report PDFs requires confirming your registered Phone or NIC number.`;
      }
    } else if (isTracking) {
      if (language === 'si') {
        reply = `නිවසට පැමිණ සාම්පල එකතු කිරීමේ ඇණවුම් සඳහා, ලැබ් එක මගින් සාම්පල එකතු කිරීමේ නියෝජිතයෙකු එවූ විට, ඔබගේ Dashboard එකේ 'Track Agent Live' බොත්තමක් ලැබෙනු ඇත. එය ක්ලික් කිරීමෙන් නියෝජිතයා සිටින ස්ථානය සිතියමකින් සජීවීව දැකගත හැක.`;
      } else if (language === 'ta') {
        reply = `வீட்டு மாதிரி சேகரிப்பு ஆர்டர்களுக்கு, ஆய்வகம் மாதிரி சேகரிப்பு முகவரை அனுப்பியதும், உங்கள் Dashboard இல் 'Track Agent Live' பொத்தான் காட்டப்படும். அதைக் கிளிக் செய்வதன் மூலம் முகவரின் இருப்பிடத்தை வரைபடத்தில் நேரலையாகக் கண்காணிக்கலாம்.`;
      } else {
        reply = `For home collection bookings, once the laboratory dispatches an agent, you will see a 'Track Agent Live' button on your patient Dashboard. Click it to track the agent's real-time coordinate position on a live Leaflet map.`;
      }
    } else {
      if (language === 'si') {
        reply = `මම ඔබගේ AI රසායනාගාර සහායකයායි. ඔබට පහත දෑ පිළිබඳව මගෙන් විමසිය හැක:\n` +
          `• පවතින ලැබ් පරීක්ෂණ (උදා: fasting blood sugar පරීක්ෂණ)\n` +
          `• පරීක්ෂණ සඳහා සූදානම් වීමේ නීති (නිරාහාරව සිටීම)\n` +
          `• පවුලේ සාමාජිකයින් සඳහා වෙන් කිරීම් කරන්නේ කෙසේද?\n` +
          `• සිතියමෙන් සාම්පල එකතු කරන්නන් නිරීක්ෂණය කිරීම\n` +
          `• OTP සහ වාර්තා PDF බාගත කිරීම්`;
      } else if (language === 'ta') {
        reply = `நான் உங்கள் AI ஆய்வக உதவியாளர். பின்வருவனவற்றைப் பற்றி என்னிடம் கேட்கலாம்:\n` +
          `• கிடைக்கக்கூடிய சோதனைகள் (எ.கா. fasting blood sugar)\n` +
          `• சோதனைக்கான தயாரிப்பு வழிகாட்டி (உபவாசம் இருப்பது)\n` +
          `• குடும்ப உறுப்பினர்களுக்கு எவ்வாறு பதிவு செய்வது?\n` +
          `• மாதிரி சேகரிப்பாளர்களைக் கண்காணிப்பது\n` +
          `• OTP மற்றும் PDF அறிக்கை பதிவிறக்கங்கள்`;
      } else {
        reply = `I am your AI Lab Assistant. You can ask me about:\n` +
          `• Available lab tests (e.g. Fasting Blood Sugar, Lipid Profile)\n` +
          `• Test preparations (e.g. fasting guidelines)\n` +
          `• How to book tests for family members\n` +
          `• Tracking sample collection agents on the live map\n` +
          `• OTP codes and secure PDF report downloads`;
      }
    }

    return res.json({ success: true, reply, source: 'local' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get chat history between current user and another user
 * GET /api/chat/history/:userId
 */
exports.getChatHistory = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    const messages = await Message.find({
      $or: [
        { senderId: currentUserId, receiverId: userId },
        { senderId: userId, receiverId: currentUserId }
      ]
    }).sort({ createdAt: 1 });

    // Mark as read if current user is receiver
    await Message.updateMany(
      { senderId: userId, receiverId: currentUserId, read: false },
      { $set: { read: true } }
    );

    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
};

/**
 * Get recent conversations for current user
 * GET /api/chat/conversations
 */
exports.getConversations = async (req, res, next) => {
  try {
    const currentUserId = req.user.id;

    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { senderId: new mongoose.Types.ObjectId(currentUserId) },
            { receiverId: new mongoose.Types.ObjectId(currentUserId) }
          ]
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: [{ $toString: "$senderId" }, { $toString: currentUserId }] },
              "$receiverId",
              "$senderId"
            ]
          },
          lastMessage: { $first: "$$ROOT" }
        }
      },
      {
        $match: {
          $expr: { $ne: [{ $toString: "$_id" }, { $toString: currentUserId }] }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      {
        $unwind: "$userDetails"
      },
      {
        $project: {
          _id: 1,
          lastMessage: 1,
          "userDetails.name": 1,
          "userDetails.email": 1,
          "userDetails.role": 1
        }
      },
      {
        $sort: { "lastMessage.createdAt": -1 }
      }
    ]);

    res.json({ success: true, data: conversations });
  } catch (error) {
    next(error);
  }
};
