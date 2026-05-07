const languages = {
  "en": "English",
  "hi": "Hindi",
  "te": "Telugu",
  "ta": "Tamil",
  "ml": "Malayalam",
  "kn": "Kannada",
  "mr": "Marathi",
  "gu": "Gujarati",
  "pa": "Punjabi",
  "ur": "Urdu",
  "ar": "Arabic",
  "fr": "French",
  "de": "German",
  "es": "Spanish",
  "it": "Italian",
  "pt": "Portuguese",
  "ru": "Russian",
  "ja": "Japanese",
  "ko": "Korean",
  "zh": "Chinese",
  "tr": "Turkish"
};

const fromText = document.querySelector(".from-text"),
  toText = document.querySelector(".to-text"),
  exchangeIcon = document.querySelector(".exchange"),
  selectTag = document.querySelectorAll("select"),
  icons = document.querySelectorAll(".row ion-icon"),
  translateBtn = document.querySelector("button");

/* Load voices properly */
speechSynthesis.onvoiceschanged = () => {
  speechSynthesis.getVoices();
};

/* Populate languages */
selectTag.forEach((tag, id) => {
  for (let lang_code in languages) {

    let selected =
      id == 0
        ? lang_code == "en"
          ? "selected"
          : ""
        : lang_code == "hi"
          ? "selected"
          : "";

    let option = `<option ${selected} value="${lang_code}">
        ${languages[lang_code]}
      </option>`;

    tag.insertAdjacentHTML("beforeend", option);
  }
});

/* Clear output */
fromText.addEventListener("keyup", () => {
  if (!fromText.value) {
    toText.value = "";
  }
});

/* TRANSLATE */
translateBtn.addEventListener("click", async () => {

  let text = fromText.value.trim(),
    translateFrom = selectTag[0].value,
    translateTo = selectTag[1].value;

  if (!text) return;

  toText.setAttribute("placeholder", "Translating...");

  try {

    const url =
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${translateFrom}&tl=${translateTo}&dt=t&q=${encodeURIComponent(text)}`;

    const response = await fetch(url);
    const data = await response.json();

    toText.value = data[0][0][0];

    toText.setAttribute("placeholder", "Translation");

  } catch (err) {
    console.log(err);
    toText.value = "Translation failed!";
  }
});

/* Exchange languages */
exchangeIcon.addEventListener("click", () => {

  let tempText = fromText.value,
    tempLang = selectTag[0].value;

  fromText.value = toText.value;
  toText.value = tempText;

  selectTag[0].value = selectTag[1].value;
  selectTag[1].value = tempLang;
});

/* Copy + Speak */
icons.forEach((icon) => {

  icon.addEventListener("click", ({ target }) => {

    if (!fromText.value && !toText.value) return;

    /* COPY */
    if (target.getAttribute("name") == "copy-outline") {

      if (target.id == "from") {
        navigator.clipboard.writeText(fromText.value);
      } else {
        navigator.clipboard.writeText(toText.value);
      }

    } else {

      /* SPEAK */
      let utterance;

      if (target.id == "from") {
        utterance = new SpeechSynthesisUtterance(fromText.value);
        utterance.lang = selectTag[0].value;
      } else {
        utterance = new SpeechSynthesisUtterance(toText.value);
        utterance.lang = selectTag[1].value;
      }

      /* Try matching best voice */
      let voices = speechSynthesis.getVoices();
      let matchVoice = voices.find(v =>
        v.lang.includes(utterance.lang)
      );

      if (matchVoice) {
        utterance.voice = matchVoice;
      }

      speechSynthesis.speak(utterance);
    }
  });
});