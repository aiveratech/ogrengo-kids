// server.ts
import "dotenv/config";
import crypto from "crypto";
import express from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

// docs/curriculum/pre-a1-actions-micro-sessions-v1.json
var pre_a1_actions_micro_sessions_v1_default = {
  schema_version: "1.0.0",
  content_id: "pre-a1-actions-micro-sessions-v1",
  title: "Actions and Movement",
  domain: "vocabulary",
  level_design_label: "Pre-A1",
  target_age: {
    min: 5,
    max: 7
  },
  language: {
    learning: "en",
    scaffolding: "tr",
    voice_locale: "en-US"
  },
  status: "editorial_draft",
  instructional_intent: "Introduce nine familiar action words through short, concrete visual listening tasks. Learners identify a spoken word by choosing a clear picture; physical movement is never required.",
  learning_outcomes: [
    "Recognise nine familiar action words when spoken clearly.",
    "Match each spoken action word to an unambiguous picture.",
    "Review previously modelled words in a low-pressure listening activity."
  ],
  accessibility_and_safety: {
    movement_required: false,
    movement_note: "Children do not need to run, walk, jump, sleep, eat, read, sit, stand or clap. Optional miming is not part of scoring and should only happen when a guardian considers the space safe.",
    camera_or_sensor_required: false,
    reading_required: false,
    writing_required: false,
    speaking_required: false,
    replay: "Learner-controlled replay is available for every model and prompt.",
    feedback: "Warm, neutral feedback. Incorrect choices are invitations to listen again, never failures.",
    assessment_constraints: [
      "No countdowns",
      "No lives or penalty points",
      "No public ranking",
      "No forced repetition or recording"
    ]
  },
  production_guidance: {
    visuals: "One clear child-friendly illustration per action. Keep the subject large and centered; use a plain, uncluttered background. Avoid ambiguous poses, unsafe contexts, frightening imagery and culturally narrow assumptions.",
    audio: "Neutral adult en-US voice; calm pace; consistent pronunciation; clean recording; no music or sound effects.",
    turkish_support: "Turkish support is for adult/guardian scaffolding and should not replace the English audio model.",
    asset_status: "No audio or illustration assets are included in this editorial JSON."
  },
  sessions: [
    {
      id: "actions-01",
      title: "Move and Go",
      duration_seconds: 300,
      new_targets: [
        "run",
        "walk",
        "jump"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's listen and look.",
          support_tr: "Dinleyelim ve resme bakal\u0131m.",
          interaction: "Show the three picture cards one at a time; no response required."
        },
        {
          id: "run-model",
          type: "model",
          duration_seconds: 55,
          target: "run",
          teacher_en: "Run. Run.",
          support_tr: "Ko\u015Fmak.",
          interaction: "Play the clear running illustration and spoken model twice. Then offer a replay."
        },
        {
          id: "run-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "run",
          teacher_en: "Listen. Run. Which picture is run?",
          support_tr: "Dinle. Run. Hangi resim ko\u015Fmay\u0131 g\xF6steriyor?",
          choices: [
            "run",
            "walk"
          ],
          correct: "run",
          feedback: "That's run. Let's listen again.",
          interaction: "Two picture choices; both choices remain visible until selected."
        },
        {
          id: "walk-model",
          type: "model",
          duration_seconds: 55,
          target: "walk",
          teacher_en: "Walk. Walk.",
          support_tr: "Y\xFCr\xFCmek.",
          interaction: "Play the clear walking illustration and spoken model twice. Then offer a replay."
        },
        {
          id: "walk-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "walk",
          teacher_en: "Listen. Walk. Which picture is walk?",
          support_tr: "Dinle. Walk. Hangi resim y\xFCr\xFCmeyi g\xF6steriyor?",
          choices: [
            "walk",
            "jump"
          ],
          correct: "walk",
          feedback: "Yes, walk. Let's listen again.",
          interaction: "Two picture choices; both choices remain visible until selected."
        },
        {
          id: "jump-model",
          type: "model",
          duration_seconds: 55,
          target: "jump",
          teacher_en: "Jump. Jump.",
          support_tr: "Z\u0131plamak.",
          interaction: "Play the clear jumping illustration and spoken model twice. Then offer a replay."
        },
        {
          id: "jump-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "jump",
          teacher_en: "Listen. Jump. Which picture is jump?",
          support_tr: "Dinle. Jump. Hangi resim z\u0131plamay\u0131 g\xF6steriyor?",
          choices: [
            "jump",
            "run"
          ],
          correct: "jump",
          feedback: "You found jump. Let's listen again.",
          interaction: "Two picture choices; both choices remain visible until selected."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "actions-02",
      title: "Everyday Actions",
      duration_seconds: 300,
      new_targets: [
        "sleep",
        "eat",
        "read"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's listen and look.",
          support_tr: "Dinleyelim ve resme bakal\u0131m.",
          interaction: "Show the three picture cards one at a time; no response required."
        },
        {
          id: "sleep-model",
          type: "model",
          duration_seconds: 55,
          target: "sleep",
          teacher_en: "Sleep. Sleep.",
          support_tr: "Uyumak.",
          interaction: "Show a peaceful, safe sleeping scene; play the spoken model twice and offer replay."
        },
        {
          id: "sleep-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "sleep",
          teacher_en: "Listen. Sleep. Which picture is sleep?",
          support_tr: "Dinle. Sleep. Hangi resim uyumay\u0131 g\xF6steriyor?",
          choices: [
            "sleep",
            "eat"
          ],
          correct: "sleep",
          feedback: "That's sleep. Let's listen again.",
          interaction: "Two picture choices; no time limit."
        },
        {
          id: "eat-model",
          type: "model",
          duration_seconds: 55,
          target: "eat",
          teacher_en: "Eat. Eat.",
          support_tr: "Yemek yemek.",
          interaction: "Show a calm, age-appropriate eating scene with ordinary food; play the spoken model twice."
        },
        {
          id: "eat-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "eat",
          teacher_en: "Listen. Eat. Which picture is eat?",
          support_tr: "Dinle. Eat. Hangi resim yemek yemeyi g\xF6steriyor?",
          choices: [
            "eat",
            "read"
          ],
          correct: "eat",
          feedback: "Yes, eat. Let's listen again.",
          interaction: "Two picture choices; no time limit."
        },
        {
          id: "read-model",
          type: "model",
          duration_seconds: 55,
          target: "read",
          teacher_en: "Read. Read.",
          support_tr: "Okumak.",
          interaction: "Show a child looking at an open picture book; do not require the learner to read text."
        },
        {
          id: "read-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "read",
          teacher_en: "Listen. Read. Which picture is read?",
          support_tr: "Dinle. Read. Hangi resim okumay\u0131 g\xF6steriyor?",
          choices: [
            "read",
            "sleep"
          ],
          correct: "read",
          feedback: "You found read. Let's listen again.",
          interaction: "Two picture choices; no time limit."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "actions-03",
      title: "What Are They Doing?",
      duration_seconds: 300,
      new_targets: [
        "sit",
        "stand",
        "clap"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's listen and look.",
          support_tr: "Dinleyelim ve resme bakal\u0131m.",
          interaction: "Show the three picture cards one at a time; no response required."
        },
        {
          id: "sit-model",
          type: "model",
          duration_seconds: 55,
          target: "sit",
          teacher_en: "Sit. Sit.",
          support_tr: "Oturmak.",
          interaction: "Show a clear illustration of a person sitting safely on a chair; spoken model twice."
        },
        {
          id: "sit-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "sit",
          teacher_en: "Listen. Sit. Which picture is sit?",
          support_tr: "Dinle. Sit. Hangi resim oturmay\u0131 g\xF6steriyor?",
          choices: [
            "sit",
            "stand"
          ],
          correct: "sit",
          feedback: "That's sit. Let's listen again.",
          interaction: "Two picture choices; learner need not change their own position."
        },
        {
          id: "stand-model",
          type: "model",
          duration_seconds: 55,
          target: "stand",
          teacher_en: "Stand. Stand.",
          support_tr: "Ayakta durmak.",
          interaction: "Show a clear illustration of a person standing upright; spoken model twice."
        },
        {
          id: "stand-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "stand",
          teacher_en: "Listen. Stand. Which picture is stand?",
          support_tr: "Dinle. Stand. Hangi resim ayakta durmay\u0131 g\xF6steriyor?",
          choices: [
            "stand",
            "clap"
          ],
          correct: "stand",
          feedback: "Yes, stand. Let's listen again.",
          interaction: "Two picture choices; learner need not stand up."
        },
        {
          id: "clap-model",
          type: "model",
          duration_seconds: 55,
          target: "clap",
          teacher_en: "Clap. Clap.",
          support_tr: "Alk\u0131\u015Flamak.",
          interaction: "Show hands clapping in a friendly, non-crowded scene; spoken model twice."
        },
        {
          id: "clap-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "clap",
          teacher_en: "Listen. Clap. Which picture is clap?",
          support_tr: "Dinle. Clap. Hangi resim alk\u0131\u015Flamay\u0131 g\xF6steriyor?",
          choices: [
            "clap",
            "sit"
          ],
          correct: "clap",
          feedback: "You found clap. Let's listen again.",
          interaction: "Two picture choices; no movement or sound from the learner is required."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "actions-04",
      title: "Action Word Review",
      duration_seconds: 270,
      new_targets: [],
      review_targets: [
        "run",
        "walk",
        "jump",
        "sleep",
        "eat",
        "read",
        "sit",
        "stand",
        "clap"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 15,
          teacher_en: "Let's remember our action words.",
          support_tr: "Eylem kelimelerimizi hat\u0131rlayal\u0131m.",
          interaction: "Show a calm overview of the nine picture cards."
        },
        {
          id: "review-move",
          type: "review",
          duration_seconds: 75,
          targets: [
            "run",
            "walk",
            "jump"
          ],
          teacher_en: "Listen. Run. Walk. Jump.",
          support_tr: "Dinle. Ko\u015Fmak, y\xFCr\xFCmek, z\u0131plamak.",
          interaction: "Model each word once before its two-choice picture prompt. No new word is introduced."
        },
        {
          id: "review-everyday",
          type: "review",
          duration_seconds: 75,
          targets: [
            "sleep",
            "eat",
            "read"
          ],
          teacher_en: "Listen. Sleep. Eat. Read.",
          support_tr: "Dinle. Uyumak, yemek yemek, okumak.",
          interaction: "Model each word once before its two-choice picture prompt. No new word is introduced."
        },
        {
          id: "review-positions",
          type: "review",
          duration_seconds: 75,
          targets: [
            "sit",
            "stand",
            "clap"
          ],
          teacher_en: "Listen. Sit. Stand. Clap.",
          support_tr: "Dinle. Oturmak, ayakta durmak, alk\u0131\u015Flamak.",
          interaction: "Model each word once before its two-choice picture prompt. No new word is introduced."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 30,
          teacher_en: "You listened carefully. Well done!",
          support_tr: "Dikkatle dinledin. Aferin!",
          interaction: "Warm close; no grade, rank or performance claim."
        }
      ]
    }
  ],
  editorial_review_checklist: [
    "All target words are familiar, concrete action verbs suitable for an introductory listening sequence.",
    "Each new target is modelled before its guided two-choice check.",
    "The review session includes only previously modelled targets.",
    "No learner movement, speech, reading, writing, camera or microphone is required.",
    "Visuals must distinguish the target action clearly without relying on written labels.",
    "Turkish support is concise and does not add new English grammar demands.",
    "A 5\u20136 and 6\u20137 developmental review should be completed before production.",
    "Audio pronunciation, illustration clarity and task usability require human QA before release."
  ],
  limitations: [
    "This is an editorial curriculum draft, not a CEFR certification.",
    "No audio or illustration assets are included.",
    "This file is not integrated into the app runtime.",
    "The content has not been tested with children or guardians."
  ]
};

// docs/curriculum/pre-a1-body-parts-micro-sessions-v1.json
var pre_a1_body_parts_micro_sessions_v1_default = {
  schema_version: "1.0.0",
  content_id: "pre-a1-body-parts-micro-sessions-v1",
  title: "My Body",
  domain: "vocabulary",
  level_design_label: "Pre-A1",
  target_age: {
    min: 5,
    max: 7
  },
  language: {
    learning: "en",
    scaffolding: "tr",
    voice_locale: "en-US"
  },
  status: "editorial_draft",
  instructional_intent: "Introduce nine familiar body-part words through short, respectful visual listening activities. Learners identify a spoken word by choosing a clear picture or pointing within an illustration; no body movement, touching or speaking is required.",
  learning_outcomes: [
    "Recognise nine familiar body-part words when spoken clearly.",
    "Match each spoken word to the corresponding body part in a clear illustration.",
    "Review previously modelled words in a low-pressure listening activity."
  ],
  inclusion_and_safety: {
    body_representation: "Use friendly, inclusive illustrations showing varied skin tones, body types and abilities without making any one appearance the default.",
    dignity: "Use neutral, respectful and age-appropriate language. Avoid jokes, shame, body judgement or unnecessary exposure.",
    physical_contact_required: false,
    movement_required: false,
    self_touch_required: false,
    camera_or_sensor_required: false,
    reading_required: false,
    writing_required: false,
    speaking_required: false,
    feedback: "Warm, neutral feedback. Incorrect choices are invitations to listen again, never failures.",
    replay: "Learner-controlled replay is available for every model and prompt.",
    assessment_constraints: [
      "No countdowns",
      "No lives or penalty points",
      "No public ranking",
      "No forced repetition or recording"
    ]
  },
  production_guidance: {
    visuals: "Use a simple, friendly full-body character illustration with clear, proportionate body parts. Highlight only the target area with a gentle outline or soft spotlight; do not rely on colour alone. Keep the background uncluttered and avoid medically graphic detail.",
    audio: "Neutral adult en-US voice; calm pace; consistent pronunciation; clean recording; no music or sound effects.",
    turkish_support: "Turkish support is for adult/guardian scaffolding and should not replace the English audio model.",
    accessibility: "Provide sufficient contrast, large touch targets and non-colour visual cues. Do not require the learner to identify body parts on their own body.",
    asset_status: "No audio or illustration assets are included in this editorial JSON."
  },
  sessions: [
    {
      id: "body-01",
      title: "Face \u2013 Part 1",
      duration_seconds: 300,
      new_targets: [
        "head",
        "eyes",
        "ears"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look and listen.",
          support_tr: "Bakal\u0131m ve dinleyelim.",
          interaction: "Show a friendly character portrait and full-body view; no response required."
        },
        {
          id: "head-model",
          type: "model",
          duration_seconds: 55,
          target: "head",
          teacher_en: "Head. Head.",
          support_tr: "Ba\u015F.",
          interaction: "Highlight the whole head area on the character illustration; play the spoken model twice and offer replay."
        },
        {
          id: "head-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "head",
          teacher_en: "Listen. Head. Which picture shows the head?",
          support_tr: "Dinle. Head. Hangi resim ba\u015F\u0131 g\xF6steriyor?",
          choices: [
            "head",
            "hand"
          ],
          correct: "head",
          feedback: "That's the head. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "eyes-model",
          type: "model",
          duration_seconds: 55,
          target: "eyes",
          teacher_en: "Eyes. Eyes.",
          support_tr: "G\xF6zler.",
          interaction: "Gently highlight both eyes on the portrait; avoid implying that all people have the same eye appearance."
        },
        {
          id: "eyes-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "eyes",
          teacher_en: "Listen. Eyes. Which picture shows the eyes?",
          support_tr: "Dinle. Eyes. Hangi resim g\xF6zleri g\xF6steriyor?",
          choices: [
            "eyes",
            "ears"
          ],
          correct: "eyes",
          feedback: "Yes, eyes. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "ears-model",
          type: "model",
          duration_seconds: 55,
          target: "ears",
          teacher_en: "Ears. Ears.",
          support_tr: "Kulaklar.",
          interaction: "Highlight both ears on the portrait; play the spoken model twice and offer replay."
        },
        {
          id: "ears-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "ears",
          teacher_en: "Listen. Ears. Which picture shows the ears?",
          support_tr: "Dinle. Ears. Hangi resim kulaklar\u0131 g\xF6steriyor?",
          choices: [
            "ears",
            "eyes"
          ],
          correct: "ears",
          feedback: "You found the ears. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "body-02",
      title: "Face \u2013 Part 2",
      duration_seconds: 300,
      new_targets: [
        "nose",
        "mouth",
        "hands"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look and listen.",
          support_tr: "Bakal\u0131m ve dinleyelim.",
          interaction: "Show the same friendly character portrait and full-body view."
        },
        {
          id: "nose-model",
          type: "model",
          duration_seconds: 55,
          target: "nose",
          teacher_en: "Nose. Nose.",
          support_tr: "Burun.",
          interaction: "Highlight the nose clearly on the portrait; play the spoken model twice."
        },
        {
          id: "nose-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "nose",
          teacher_en: "Listen. Nose. Which picture shows the nose?",
          support_tr: "Dinle. Nose. Hangi resim burnu g\xF6steriyor?",
          choices: [
            "nose",
            "mouth"
          ],
          correct: "nose",
          feedback: "That's the nose. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "mouth-model",
          type: "model",
          duration_seconds: 55,
          target: "mouth",
          teacher_en: "Mouth. Mouth.",
          support_tr: "A\u011F\u0131z.",
          interaction: "Highlight the mouth on the portrait; use a neutral, friendly expression."
        },
        {
          id: "mouth-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "mouth",
          teacher_en: "Listen. Mouth. Which picture shows the mouth?",
          support_tr: "Dinle. Mouth. Hangi resim a\u011Fz\u0131 g\xF6steriyor?",
          choices: [
            "mouth",
            "nose"
          ],
          correct: "mouth",
          feedback: "Yes, mouth. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "hands-model",
          type: "model",
          duration_seconds: 55,
          target: "hands",
          teacher_en: "Hands. Hands.",
          support_tr: "Eller.",
          interaction: "Highlight both hands on the full-body illustration; avoid requiring the learner to touch or show their own hands."
        },
        {
          id: "hands-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "hands",
          teacher_en: "Listen. Hands. Which picture shows the hands?",
          support_tr: "Dinle. Hands. Hangi resim elleri g\xF6steriyor?",
          choices: [
            "hands",
            "ears"
          ],
          correct: "hands",
          feedback: "You found the hands. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "body-03",
      title: "Arms and Legs",
      duration_seconds: 300,
      new_targets: [
        "arms",
        "legs",
        "feet"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look and listen.",
          support_tr: "Bakal\u0131m ve dinleyelim.",
          interaction: "Show a full-body character illustration with arms, legs and feet clearly visible."
        },
        {
          id: "arms-model",
          type: "model",
          duration_seconds: 55,
          target: "arms",
          teacher_en: "Arms. Arms.",
          support_tr: "Kollar.",
          interaction: "Highlight both arms from shoulder to wrist; do not require the learner to move."
        },
        {
          id: "arms-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "arms",
          teacher_en: "Listen. Arms. Which picture shows the arms?",
          support_tr: "Dinle. Arms. Hangi resim kollar\u0131 g\xF6steriyor?",
          choices: [
            "arms",
            "legs"
          ],
          correct: "arms",
          feedback: "That's arms. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "legs-model",
          type: "model",
          duration_seconds: 55,
          target: "legs",
          teacher_en: "Legs. Legs.",
          support_tr: "Bacaklar.",
          interaction: "Highlight both legs on the full-body illustration; keep the pose neutral and clear."
        },
        {
          id: "legs-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "legs",
          teacher_en: "Listen. Legs. Which picture shows the legs?",
          support_tr: "Dinle. Legs. Hangi resim bacaklar\u0131 g\xF6steriyor?",
          choices: [
            "legs",
            "feet"
          ],
          correct: "legs",
          feedback: "Yes, legs. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "feet-model",
          type: "model",
          duration_seconds: 55,
          target: "feet",
          teacher_en: "Feet. Feet.",
          support_tr: "Ayaklar.",
          interaction: "Highlight both feet on the full-body illustration; avoid footwear obscuring the target."
        },
        {
          id: "feet-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "feet",
          teacher_en: "Listen. Feet. Which picture shows the feet?",
          support_tr: "Dinle. Feet. Hangi resim ayaklar\u0131 g\xF6steriyor?",
          choices: [
            "feet",
            "hands"
          ],
          correct: "feet",
          feedback: "You found the feet. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "body-04",
      title: "My Body \u2013 Review",
      duration_seconds: 270,
      new_targets: [],
      review_targets: [
        "head",
        "eyes",
        "ears",
        "nose",
        "mouth",
        "hands",
        "arms",
        "legs",
        "feet"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 15,
          teacher_en: "Let's remember our body words.",
          support_tr: "V\xFCcudumuzla ilgili kelimeleri hat\u0131rlayal\u0131m.",
          interaction: "Show the full-body character illustration and a calm overview of the nine target areas."
        },
        {
          id: "review-face-a",
          type: "review",
          duration_seconds: 75,
          targets: [
            "head",
            "eyes",
            "ears"
          ],
          teacher_en: "Listen. Head. Eyes. Ears.",
          support_tr: "Dinle. Ba\u015F, g\xF6zler, kulaklar.",
          interaction: "Model each word once before its two-choice picture prompt. No new word is introduced."
        },
        {
          id: "review-face-b",
          type: "review",
          duration_seconds: 75,
          targets: [
            "nose",
            "mouth",
            "hands"
          ],
          teacher_en: "Listen. Nose. Mouth. Hands.",
          support_tr: "Dinle. Burun, a\u011F\u0131z, eller.",
          interaction: "Model each word once before its two-choice picture prompt. No new word is introduced."
        },
        {
          id: "review-body",
          type: "review",
          duration_seconds: 75,
          targets: [
            "arms",
            "legs",
            "feet"
          ],
          teacher_en: "Listen. Arms. Legs. Feet.",
          support_tr: "Dinle. Kollar, bacaklar, ayaklar.",
          interaction: "Model each word once before its two-choice picture prompt. No new word is introduced."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 30,
          teacher_en: "You listened carefully. Well done!",
          support_tr: "Dikkatle dinledin. Aferin!",
          interaction: "Warm close; no grade, rank or performance claim."
        }
      ]
    }
  ],
  editorial_review_checklist: [
    "All nine targets are familiar, concrete body-part words suitable for an introductory listening sequence.",
    "Plural forms eyes, ears, hands, arms, legs and feet are consistently modelled as plural words.",
    "Each new target is modelled before its guided two-choice check.",
    "The review session includes only previously modelled targets.",
    "No learner movement, self-touch, speech, reading, writing, camera or microphone is required.",
    "Illustrations are respectful, inclusive, proportionate and visually unambiguous.",
    "Visual highlighting does not rely on colour alone.",
    "Turkish support is concise and does not add new English grammar demands.",
    "A 5\u20136 and 6\u20137 developmental review should be completed before production.",
    "Audio pronunciation, illustration clarity and task usability require human QA before release."
  ],
  limitations: [
    "This is an editorial curriculum draft, not a CEFR certification.",
    "No audio or illustration assets are included.",
    "This file is not integrated into the app runtime.",
    "The content has not been tested with children or guardians."
  ]
};

// docs/curriculum/pre-a1-family-micro-sessions-v1.json
var pre_a1_family_micro_sessions_v1_default = {
  schema_version: "1.0.0",
  content_id: "pre-a1-family-micro-sessions-v1",
  title: "Family and Friends",
  domain: "vocabulary",
  level_design_label: "Pre-A1",
  target_age: {
    min: 5,
    max: 7
  },
  language: {
    learning: "en",
    scaffolding: "tr",
    voice_locale: "en-US"
  },
  status: "editorial_draft",
  instructional_intent: "Introduce nine familiar people-and-relationship words through short, respectful visual listening activities. Present varied family structures and caring relationships without implying that every learner has the same family members or home situation.",
  learning_outcomes: [
    "Recognise nine familiar family and relationship words when spoken clearly.",
    "Match each spoken word to a clear, respectful illustration.",
    "Review previously modelled words in a low-pressure listening activity."
  ],
  inclusion_and_safety: {
    family_representation: "Show varied family structures, including single-parent, multigenerational, adoptive, blended and other caring households. Do not suggest that one family structure is the normal or complete one.",
    emotional_safety: "Do not ask learners to identify, name, draw, photograph or disclose their own family members or living arrangements.",
    caregiver_language: "Use 'the grown-ups who care for you' as optional adult-facing scaffolding. Do not assume that a learner lives with a mother, father or grandparents.",
    friend_representation: "Show friendship as a caring peer relationship, distinct from family membership.",
    dignity: "Avoid stereotypes about gender, age, culture, disability, appearance or family roles.",
    camera_or_sensor_required: false,
    reading_required: false,
    writing_required: false,
    speaking_required: false,
    personal_disclosure_required: false,
    replay: "Learner-controlled replay is available for every model and prompt.",
    feedback: "Warm, neutral feedback. Incorrect choices are invitations to listen again, never failures.",
    assessment_constraints: [
      "No countdowns",
      "No lives or penalty points",
      "No public ranking",
      "No forced repetition or recording"
    ]
  },
  production_guidance: {
    visuals: "Use friendly, inclusive illustrations with varied skin tones, ages, abilities and family arrangements. Keep each target person visually clear without relying on gender stereotypes, clothing stereotypes or written labels. A target should be identifiable from the relationship context, not from appearance alone.",
    audio: "Neutral adult en-US voice; calm pace; consistent pronunciation; clean recording; no music or sound effects.",
    turkish_support: "Turkish support is for adult/guardian scaffolding and should not replace the English audio model.",
    accessibility: "Use large touch targets, sufficient contrast and non-colour visual cues. Avoid visual clutter and emotionally loaded family scenes.",
    asset_status: "No audio or illustration assets are included in this editorial JSON."
  },
  sessions: [
    {
      id: "family-01",
      title: "People in a Family",
      duration_seconds: 300,
      new_targets: [
        "mother",
        "father",
        "sister"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look and listen.",
          support_tr: "Bakal\u0131m ve dinleyelim.",
          interaction: "Show a small set of varied, friendly family illustrations; no response required."
        },
        {
          id: "mother-model",
          type: "model",
          duration_seconds: 55,
          target: "mother",
          teacher_en: "Mother. This is a mother.",
          support_tr: "Anne.",
          interaction: "Show one clear illustration of a mother in an everyday caring interaction. Do not imply every child has a mother at home."
        },
        {
          id: "mother-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "mother",
          teacher_en: "Listen. Mother. Which picture shows a mother?",
          support_tr: "Dinle. Mother. Hangi resimde bir anne var?",
          choices: [
            "mother",
            "father"
          ],
          correct: "mother",
          feedback: "That's a mother. Let's listen again.",
          interaction: "Two clear picture choices; no time limit and no reference to the learner's own family."
        },
        {
          id: "father-model",
          type: "model",
          duration_seconds: 55,
          target: "father",
          teacher_en: "Father. This is a father.",
          support_tr: "Baba.",
          interaction: "Show one clear illustration of a father in an everyday caring interaction. Do not imply every child has a father at home."
        },
        {
          id: "father-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "father",
          teacher_en: "Listen. Father. Which picture shows a father?",
          support_tr: "Dinle. Father. Hangi resimde bir baba var?",
          choices: [
            "father",
            "sister"
          ],
          correct: "father",
          feedback: "Yes, a father. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "sister-model",
          type: "model",
          duration_seconds: 55,
          target: "sister",
          teacher_en: "Sister. This is a sister.",
          support_tr: "K\u0131z karde\u015F.",
          interaction: "Show a sister as one member of a varied family scene. Avoid implying that sisters must look or behave a particular way."
        },
        {
          id: "sister-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "sister",
          teacher_en: "Listen. Sister. Which picture shows a sister?",
          support_tr: "Dinle. Sister. Hangi resimde bir k\u0131z karde\u015F var?",
          choices: [
            "sister",
            "mother"
          ],
          correct: "sister",
          feedback: "You found a sister. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "family-02",
      title: "Brothers and Babies",
      duration_seconds: 300,
      new_targets: [
        "brother",
        "baby",
        "grandmother"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look and listen.",
          support_tr: "Bakal\u0131m ve dinleyelim.",
          interaction: "Show varied family illustrations; no response required."
        },
        {
          id: "brother-model",
          type: "model",
          duration_seconds: 55,
          target: "brother",
          teacher_en: "Brother. This is a brother.",
          support_tr: "Erkek karde\u015F.",
          interaction: "Show a brother in a friendly everyday scene; avoid gender-role stereotypes."
        },
        {
          id: "brother-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "brother",
          teacher_en: "Listen. Brother. Which picture shows a brother?",
          support_tr: "Dinle. Brother. Hangi resimde bir erkek karde\u015F var?",
          choices: [
            "brother",
            "baby"
          ],
          correct: "brother",
          feedback: "That's a brother. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "baby-model",
          type: "model",
          duration_seconds: 55,
          target: "baby",
          teacher_en: "Baby. This is a baby.",
          support_tr: "Bebek.",
          interaction: "Show a safely supported baby with a caring adult nearby; no unsafe handling or distress."
        },
        {
          id: "baby-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "baby",
          teacher_en: "Listen. Baby. Which picture shows a baby?",
          support_tr: "Dinle. Baby. Hangi resimde bir bebek var?",
          choices: [
            "baby",
            "grandmother"
          ],
          correct: "baby",
          feedback: "Yes, a baby. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "grandmother-model",
          type: "model",
          duration_seconds: 55,
          target: "grandmother",
          teacher_en: "Grandmother. This is a grandmother.",
          support_tr: "B\xFCy\xFCkanne; babaanne veya anneanne.",
          interaction: "Show a grandmother in a warm everyday interaction. Avoid suggesting all grandmothers have the same age, appearance or role."
        },
        {
          id: "grandmother-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "grandmother",
          teacher_en: "Listen. Grandmother. Which picture shows a grandmother?",
          support_tr: "Dinle. Grandmother. Hangi resimde bir b\xFCy\xFCkanne var?",
          choices: [
            "grandmother",
            "brother"
          ],
          correct: "grandmother",
          feedback: "You found a grandmother. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "family-03",
      title: "Grandfathers and Friends",
      duration_seconds: 300,
      new_targets: [
        "grandfather",
        "family",
        "friend"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look and listen.",
          support_tr: "Bakal\u0131m ve dinleyelim.",
          interaction: "Show a range of family and friendship scenes; no response required."
        },
        {
          id: "grandfather-model",
          type: "model",
          duration_seconds: 55,
          target: "grandfather",
          teacher_en: "Grandfather. This is a grandfather.",
          support_tr: "B\xFCy\xFCkbaba; dede.",
          interaction: "Show a grandfather in a warm everyday interaction. Avoid suggesting all grandfathers have the same age, appearance or role."
        },
        {
          id: "grandfather-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "grandfather",
          teacher_en: "Listen. Grandfather. Which picture shows a grandfather?",
          support_tr: "Dinle. Grandfather. Hangi resimde bir b\xFCy\xFCkbaba var?",
          choices: [
            "grandfather",
            "grandmother"
          ],
          correct: "grandfather",
          feedback: "That's a grandfather. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "family-model",
          type: "model",
          duration_seconds: 55,
          target: "family",
          teacher_en: "Family. People in a family.",
          support_tr: "Aile. Bir ailedeki insanlar.",
          interaction: "Show more than one varied family arrangement. Do not imply that a family must contain a mother, father and children."
        },
        {
          id: "family-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "family",
          teacher_en: "Listen. Family. Which picture shows a family?",
          support_tr: "Dinle. Family. Hangi resim bir aileyi g\xF6steriyor?",
          choices: [
            "family",
            "friend"
          ],
          correct: "family",
          feedback: "Yes, a family. Let's listen again.",
          interaction: "Two clear picture choices; do not ask the learner to compare with their own household."
        },
        {
          id: "friend-model",
          type: "model",
          duration_seconds: 55,
          target: "friend",
          teacher_en: "Friend. This is a friend.",
          support_tr: "Arkada\u015F.",
          interaction: "Show two children sharing a friendly, inclusive activity; avoid implying friendship depends on appearance or ability."
        },
        {
          id: "friend-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "friend",
          teacher_en: "Listen. Friend. Which picture shows a friend?",
          support_tr: "Dinle. Friend. Hangi resimde bir arkada\u015F var?",
          choices: [
            "friend",
            "family"
          ],
          correct: "friend",
          feedback: "You found a friend. Let's listen again.",
          interaction: "Two clear picture choices; no time limit."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "family-04",
      title: "Family and Friends \u2013 Review",
      duration_seconds: 270,
      new_targets: [],
      review_targets: [
        "mother",
        "father",
        "sister",
        "brother",
        "baby",
        "grandmother",
        "grandfather",
        "family",
        "friend"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 15,
          teacher_en: "Let's remember our people words.",
          support_tr: "\u0130nsanlarla ilgili kelimelerimizi hat\u0131rlayal\u0131m.",
          interaction: "Show varied family and friendship illustrations without asking about the learner's own relationships."
        },
        {
          id: "review-close-family",
          type: "review",
          duration_seconds: 75,
          targets: [
            "mother",
            "father",
            "sister"
          ],
          teacher_en: "Listen. Mother. Father. Sister.",
          support_tr: "Dinle. Anne, baba, k\u0131z karde\u015F.",
          interaction: "Model each word once before its two-choice picture prompt. No new word is introduced."
        },
        {
          id: "review-family-members",
          type: "review",
          duration_seconds: 75,
          targets: [
            "brother",
            "baby",
            "grandmother"
          ],
          teacher_en: "Listen. Brother. Baby. Grandmother.",
          support_tr: "Dinle. Erkek karde\u015F, bebek, b\xFCy\xFCkanne.",
          interaction: "Model each word once before its two-choice picture prompt. No new word is introduced."
        },
        {
          id: "review-people",
          type: "review",
          duration_seconds: 75,
          targets: [
            "grandfather",
            "family",
            "friend"
          ],
          teacher_en: "Listen. Grandfather. Family. Friend.",
          support_tr: "Dinle. B\xFCy\xFCkbaba, aile, arkada\u015F.",
          interaction: "Model each word once before its two-choice picture prompt. No new word is introduced."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 30,
          teacher_en: "You listened carefully. Well done!",
          support_tr: "Dikkatle dinledin. Aferin!",
          interaction: "Warm close; no grade, rank or performance claim."
        }
      ]
    }
  ],
  editorial_review_checklist: [
    "All nine targets are introduced with clear spoken models before their guided two-choice checks.",
    "The review session includes only previously modelled targets.",
    "Family illustrations show varied structures and avoid presenting one household type as the default.",
    "Learners are never asked to disclose, identify or photograph their own family members.",
    "The word friend is taught as a peer relationship and is not conflated with family.",
    "Grandmother and grandfather illustrations avoid age, appearance and role stereotypes.",
    "No learner speech, reading, writing, camera or microphone is required.",
    "Turkish support is concise and appropriate for adult/guardian scaffolding.",
    "A 5\u20136 and 6\u20137 developmental review should be completed before production.",
    "Audio pronunciation, illustration clarity and task usability require human QA before release."
  ],
  limitations: [
    "This is an editorial curriculum draft, not a CEFR certification.",
    "No audio or illustration assets are included.",
    "This file is not integrated into the app runtime.",
    "The content has not been tested with children or guardians."
  ]
};

// docs/curriculum/pre-a1-numbers-micro-sessions-v1.json
var pre_a1_numbers_micro_sessions_v1_default = {
  schema_version: "1.0.0",
  content_id: "pre-a1-numbers-micro-sessions-v1",
  title: "Numbers 1\u201310",
  domain: "early_numeracy_and_english_vocabulary",
  level_design_label: "Pre-A1",
  target_age: {
    min: 5,
    max: 7
  },
  language: {
    learning: "en",
    scaffolding: "tr",
    voice_locale: "en-US"
  },
  status: "editorial_draft",
  instructional_intent: "Introduce the English number words one to ten through spoken models, one-to-one object counting and visual quantity matching. The focus is listening and recognising small quantities, not speed or formal arithmetic.",
  learning_outcomes: [
    "Recognise and understand the spoken English number words one to ten.",
    "Count a small set of visible objects once each using one-to-one correspondence.",
    "Match a spoken number word to a picture showing the corresponding quantity.",
    "Review number words and quantities in a low-pressure activity."
  ],
  instructional_principles: {
    one_to_one_correspondence: "Highlight each object exactly once as the counting word is spoken. Keep all objects visible until the count is complete.",
    cardinality: "After counting, briefly state the final number as the total, e.g. 'One, two, three. Three.'",
    quantity_representation: "Use concrete, countable objects before introducing abstract numerals. Numeral symbols may be shown as optional secondary cues, never as the only clue.",
    avoid_subitizing_overclaim: "Do not assume learners instantly recognise quantities above three; allow deliberate counting.",
    language_load: "Teach one number word at a time. Avoid adding addition, subtraction, ordinal numbers or multi-step instructions."
  },
  accessibility_and_safety: {
    objects: "Use large, distinct, non-overlapping illustrated objects. Avoid tiny details and visually ambiguous clusters.",
    interaction: "Two-choice picture selection; large touch targets; no drag-and-drop requirement.",
    replay: "Learner-controlled replay for every model and prompt.",
    feedback: "Warm, neutral feedback. Incorrect choices invite another listen and count, never failure.",
    reading_required: false,
    writing_required: false,
    speaking_required: false,
    physical_objects_required: false,
    camera_or_sensor_required: false,
    assessment_constraints: [
      "No countdowns",
      "No lives or penalty points",
      "No public ranking",
      "No speed-based scoring"
    ]
  },
  production_guidance: {
    visuals: "Use familiar, culturally broad objects such as apples, balls, leaves or toy blocks. Within a quantity set, use objects of the same category and similar size. Keep backgrounds plain and object spacing clear.",
    audio: "Neutral adult en-US voice; calm pace; natural number pronunciation; clean recording; no music or sound effects.",
    numeral_policy: "If numerals 1\u201310 appear, present them only as optional visual reinforcement after the spoken word and counted objects are clear.",
    turkish_support: "Turkish support is for adult/guardian scaffolding and should not replace the English audio model.",
    asset_status: "No audio or illustration assets are included in this editorial JSON."
  },
  sessions: [
    {
      id: "numbers-01",
      title: "Numbers 1, 2 and 3",
      duration_seconds: 300,
      new_targets: [
        "one",
        "two",
        "three"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's count together.",
          support_tr: "Haydi birlikte sayal\u0131m.",
          interaction: "Show a small set of familiar objects; no response required."
        },
        {
          id: "one-model",
          type: "model",
          duration_seconds: 45,
          target: "one",
          teacher_en: "One. Let's count: one.",
          support_tr: "one say\u0131s\u0131.",
          interaction: "Show exactly one large, clearly separated objects. Count each object once with synchronized highlighting; play the spoken number model twice."
        },
        {
          id: "one-check",
          type: "guided_choice",
          duration_seconds: 30,
          target: "one",
          teacher_en: "Listen. one. Which picture shows one?",
          support_tr: "Dinle. one. Hangi resimde one tane var?",
          choices: [
            "one",
            "two"
          ],
          correct: "one",
          feedback: "Yes, one. Let's count again.",
          interaction: "Offer two uncluttered picture choices with clearly countable objects. No time limit; learner may replay the prompt."
        },
        {
          id: "two-model",
          type: "model",
          duration_seconds: 45,
          target: "two",
          teacher_en: "Two. Let's count: two.",
          support_tr: "two say\u0131s\u0131.",
          interaction: "Show exactly two large, clearly separated objects. Count each object once with synchronized highlighting; play the spoken number model twice."
        },
        {
          id: "two-check",
          type: "guided_choice",
          duration_seconds: 30,
          target: "two",
          teacher_en: "Listen. two. Which picture shows two?",
          support_tr: "Dinle. two. Hangi resimde two tane var?",
          choices: [
            "two",
            "three"
          ],
          correct: "two",
          feedback: "Yes, two. Let's count again.",
          interaction: "Offer two uncluttered picture choices with clearly countable objects. No time limit; learner may replay the prompt."
        },
        {
          id: "three-model",
          type: "model",
          duration_seconds: 45,
          target: "three",
          teacher_en: "Three. Let's count: three.",
          support_tr: "three say\u0131s\u0131.",
          interaction: "Show exactly three large, clearly separated objects. Count each object once with synchronized highlighting; play the spoken number model twice."
        },
        {
          id: "three-check",
          type: "guided_choice",
          duration_seconds: 30,
          target: "three",
          teacher_en: "Listen. three. Which picture shows three?",
          support_tr: "Dinle. three. Hangi resimde three tane var?",
          choices: [
            "three",
            "one"
          ],
          correct: "three",
          feedback: "Yes, three. Let's count again.",
          interaction: "Offer two uncluttered picture choices with clearly countable objects. No time limit; learner may replay the prompt."
        },
        {
          id: "counting-practice",
          type: "guided_practice",
          duration_seconds: 45,
          teacher_en: "Let's count them all again.",
          support_tr: "Hepsini bir kez daha sayal\u0131m.",
          interaction: "Show a mixed set of the three quantities already modelled in this session. Invite the learner to listen and count each set with one-to-one highlighting; no new word is introduced."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great counting!",
          support_tr: "Harika sayd\u0131n!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "numbers-02",
      title: "Numbers 4, 5 and 6",
      duration_seconds: 300,
      new_targets: [
        "four",
        "five",
        "six"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's count some more.",
          support_tr: "Biraz daha sayal\u0131m.",
          interaction: "Show familiar objects in small groups; no response required."
        },
        {
          id: "four-model",
          type: "model",
          duration_seconds: 45,
          target: "four",
          teacher_en: "Four. Let's count: four.",
          support_tr: "four say\u0131s\u0131.",
          interaction: "Show exactly four large, clearly separated objects. Count each object once with synchronized highlighting; play the spoken number model twice."
        },
        {
          id: "four-check",
          type: "guided_choice",
          duration_seconds: 30,
          target: "four",
          teacher_en: "Listen. four. Which picture shows four?",
          support_tr: "Dinle. four. Hangi resimde four tane var?",
          choices: [
            "four",
            "five"
          ],
          correct: "four",
          feedback: "Yes, four. Let's count again.",
          interaction: "Offer two uncluttered picture choices with clearly countable objects. No time limit; learner may replay the prompt."
        },
        {
          id: "five-model",
          type: "model",
          duration_seconds: 45,
          target: "five",
          teacher_en: "Five. Let's count: five.",
          support_tr: "five say\u0131s\u0131.",
          interaction: "Show exactly five large, clearly separated objects. Count each object once with synchronized highlighting; play the spoken number model twice."
        },
        {
          id: "five-check",
          type: "guided_choice",
          duration_seconds: 30,
          target: "five",
          teacher_en: "Listen. five. Which picture shows five?",
          support_tr: "Dinle. five. Hangi resimde five tane var?",
          choices: [
            "five",
            "six"
          ],
          correct: "five",
          feedback: "Yes, five. Let's count again.",
          interaction: "Offer two uncluttered picture choices with clearly countable objects. No time limit; learner may replay the prompt."
        },
        {
          id: "six-model",
          type: "model",
          duration_seconds: 45,
          target: "six",
          teacher_en: "Six. Let's count: six.",
          support_tr: "six say\u0131s\u0131.",
          interaction: "Show exactly six large, clearly separated objects. Count each object once with synchronized highlighting; play the spoken number model twice."
        },
        {
          id: "six-check",
          type: "guided_choice",
          duration_seconds: 30,
          target: "six",
          teacher_en: "Listen. six. Which picture shows six?",
          support_tr: "Dinle. six. Hangi resimde six tane var?",
          choices: [
            "six",
            "four"
          ],
          correct: "six",
          feedback: "Yes, six. Let's count again.",
          interaction: "Offer two uncluttered picture choices with clearly countable objects. No time limit; learner may replay the prompt."
        },
        {
          id: "counting-practice",
          type: "guided_practice",
          duration_seconds: 45,
          teacher_en: "Let's count them all again.",
          support_tr: "Hepsini bir kez daha sayal\u0131m.",
          interaction: "Show a mixed set of the three quantities already modelled in this session. Invite the learner to listen and count each set with one-to-one highlighting; no new word is introduced."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great counting!",
          support_tr: "Harika sayd\u0131n!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "numbers-03",
      title: "Numbers 7, 8 and 9",
      duration_seconds: 240,
      new_targets: [
        "seven",
        "eight",
        "nine"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 15,
          teacher_en: "Ready to count?",
          support_tr: "Saymaya haz\u0131r m\u0131y\u0131z?",
          interaction: "Show a clear counting mat with familiar objects; no response required."
        },
        {
          id: "seven-model",
          type: "model",
          duration_seconds: 40,
          target: "seven",
          teacher_en: "Seven. Let's count: seven.",
          support_tr: "seven say\u0131s\u0131.",
          interaction: "Show exactly seven large, clearly separated objects. Count each object once with synchronized highlighting; play the spoken number model twice."
        },
        {
          id: "seven-check",
          type: "guided_choice",
          duration_seconds: 25,
          target: "seven",
          teacher_en: "Listen. seven. Which picture shows seven?",
          support_tr: "Dinle. seven. Hangi resimde seven tane var?",
          choices: [
            "seven",
            "eight"
          ],
          correct: "seven",
          feedback: "Yes, seven. Let's count again.",
          interaction: "Offer two uncluttered picture choices with clearly countable objects. No time limit; learner may replay the prompt."
        },
        {
          id: "eight-model",
          type: "model",
          duration_seconds: 40,
          target: "eight",
          teacher_en: "Eight. Let's count: eight.",
          support_tr: "eight say\u0131s\u0131.",
          interaction: "Show exactly eight large, clearly separated objects. Count each object once with synchronized highlighting; play the spoken number model twice."
        },
        {
          id: "eight-check",
          type: "guided_choice",
          duration_seconds: 25,
          target: "eight",
          teacher_en: "Listen. eight. Which picture shows eight?",
          support_tr: "Dinle. eight. Hangi resimde eight tane var?",
          choices: [
            "eight",
            "nine"
          ],
          correct: "eight",
          feedback: "Yes, eight. Let's count again.",
          interaction: "Offer two uncluttered picture choices with clearly countable objects. No time limit; learner may replay the prompt."
        },
        {
          id: "nine-model",
          type: "model",
          duration_seconds: 40,
          target: "nine",
          teacher_en: "Nine. Let's count: nine.",
          support_tr: "nine say\u0131s\u0131.",
          interaction: "Show exactly nine large, clearly separated objects. Count each object once with synchronized highlighting; play the spoken number model twice."
        },
        {
          id: "nine-check",
          type: "guided_choice",
          duration_seconds: 25,
          target: "nine",
          teacher_en: "Listen. nine. Which picture shows nine?",
          support_tr: "Dinle. nine. Hangi resimde nine tane var?",
          choices: [
            "nine",
            "seven"
          ],
          correct: "nine",
          feedback: "Yes, nine. Let's count again.",
          interaction: "Offer two uncluttered picture choices with clearly countable objects. No time limit; learner may replay the prompt."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 30,
          teacher_en: "Wonderful counting!",
          support_tr: "Harika sayd\u0131n!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "numbers-04",
      title: "Number 10 and Numbers 1\u201310 Review",
      duration_seconds: 255,
      new_targets: [
        "ten"
      ],
      review_targets: [
        "one",
        "two",
        "three",
        "four",
        "five",
        "six",
        "seven",
        "eight",
        "nine",
        "ten"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 15,
          teacher_en: "Let's learn ten and count together.",
          support_tr: "On say\u0131s\u0131n\u0131 \xF6\u011Frenip birlikte sayal\u0131m.",
          interaction: "Show ten distinct objects; no response required."
        },
        {
          id: "ten-model",
          type: "model",
          duration_seconds: 35,
          target: "ten",
          teacher_en: "Ten. Let's count: ten.",
          support_tr: "ten say\u0131s\u0131.",
          interaction: "Show exactly ten large, clearly separated objects. Count each object once with synchronized highlighting; play the spoken number model twice."
        },
        {
          id: "ten-check",
          type: "guided_choice",
          duration_seconds: 30,
          target: "ten",
          teacher_en: "Listen. ten. Which picture shows ten?",
          support_tr: "Dinle. ten. Hangi resimde ten tane var?",
          choices: [
            "ten",
            "nine"
          ],
          correct: "ten",
          feedback: "Yes, ten. Let's count again.",
          interaction: "Offer two uncluttered picture choices with clearly countable objects. No time limit; learner may replay the prompt."
        },
        {
          id: "review-small",
          type: "review",
          duration_seconds: 50,
          targets: [
            "one",
            "two",
            "three"
          ],
          teacher_en: "One. Two. Three.",
          support_tr: "Bir. \u0130ki. \xDC\xE7.",
          interaction: "Model each word and count the matching objects once before its two-choice quantity prompt. No new word is introduced."
        },
        {
          id: "review-middle",
          type: "review",
          duration_seconds: 50,
          targets: [
            "four",
            "five",
            "six"
          ],
          teacher_en: "Four. Five. Six.",
          support_tr: "D\xF6rt. Be\u015F. Alt\u0131.",
          interaction: "Model each word and count the matching objects once before its two-choice quantity prompt. No new word is introduced."
        },
        {
          id: "review-large",
          type: "review",
          duration_seconds: 50,
          targets: [
            "seven",
            "eight",
            "nine",
            "ten"
          ],
          teacher_en: "Seven. Eight. Nine. Ten.",
          support_tr: "Yedi. Sekiz. Dokuz. On.",
          interaction: "Model each word and count the matching objects once before its two-choice quantity prompt. No new word is introduced."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 25,
          teacher_en: "You counted carefully. Well done!",
          support_tr: "Dikkatle sayd\u0131n. Aferin!",
          interaction: "Warm close; no grade, rank or performance claim."
        }
      ]
    }
  ],
  editorial_review_checklist: [
    "All ten number words are modelled clearly in English before the guided quantity check.",
    "Every displayed quantity contains exactly the stated number of countable objects.",
    "Object highlighting follows one-to-one correspondence without skipping or double-counting.",
    "The spoken final number is reinforced as the total quantity.",
    "Quantities above three are countable and not presented as instant-recognition tests.",
    "The review session contains only previously modelled number words.",
    "No learner speech, reading, writing, camera, microphone or physical objects are required.",
    "Numeral symbols are secondary cues and do not replace spoken-word and quantity understanding.",
    "A 5\u20136 and 6\u20137 developmental review should be completed before production.",
    "Audio pronunciation, object counts, illustration clarity and task usability require human QA before release."
  ],
  limitations: [
    "This is an editorial curriculum draft, not a CEFR certification or a validated mathematics assessment.",
    "No audio or illustration assets are included.",
    "This file is not integrated into the app runtime.",
    "The content has not been tested with children or guardians."
  ]
};

// docs/curriculum/pre-a1-shapes-micro-sessions-v1.json
var pre_a1_shapes_micro_sessions_v1_default = {
  schema_version: "1.0.0",
  content_id: "pre-a1-shapes-micro-sessions-v1",
  title: "Shapes",
  domain: "early_mathematical_vocabulary_and_visual_discrimination",
  level_design_label: "Pre-A1",
  target_age: {
    min: 5,
    max: 7
  },
  language: {
    learning: "en",
    scaffolding: "tr",
    voice_locale: "en-US"
  },
  status: "editorial_draft",
  instructional_intent: "Introduce nine basic shape words through spoken models and clear visual identification. Support visual discrimination without requiring learners to read labels, draw shapes or complete formal geometry tasks.",
  learning_outcomes: [
    "Recognise nine familiar shape words when spoken clearly.",
    "Identify a target shape among two clearly different visual choices.",
    "Notice simple shape features such as curved edges, straight sides and corners.",
    "Review shape names in a low-pressure listening and looking activity."
  ],
  instructional_principles: {
    concrete_to_visual: "Begin with a single large, isolated shape before showing shapes in groups or everyday objects.",
    feature_language: "Use simple descriptive language only when helpful; do not require learners to memorise side counts or geometry definitions.",
    visual_discrimination: "Use distinct silhouettes and avoid distractor pairs that are visually near-identical during first exposure.",
    shape_invariance: "Across examples, vary size and orientation while preserving the defining shape. Do not teach a square as a diamond merely by rotating it.",
    language_load: "Teach one shape name at a time. Avoid adding written spelling, complex spatial terms or formal geometry vocabulary."
  },
  accessibility_and_safety: {
    visuals: "Large, high-contrast silhouettes on uncluttered backgrounds. Never rely on colour alone to distinguish options.",
    interaction: "Two-choice visual selection with large touch targets; no drag-and-drop or drawing required.",
    replay: "Learner-controlled replay for every model and prompt.",
    feedback: "Warm, neutral feedback. Incorrect choices invite another look and listen, never failure.",
    reading_required: false,
    writing_required: false,
    drawing_required: false,
    speaking_required: false,
    physical_materials_required: false,
    camera_or_sensor_required: false,
    assessment_constraints: [
      "No countdowns",
      "No lives or penalty points",
      "No public ranking",
      "No speed-based scoring"
    ]
  },
  production_guidance: {
    visuals: "Use plain shape silhouettes with consistent stroke weight. For circle, square, triangle, rectangle, star, heart, oval, diamond and hexagon, ensure each illustration matches the intended geometry. Do not place labels inside the shape.",
    audio: "Neutral adult en-US voice; calm pace; consistent pronunciation; clean recording; no music or sound effects.",
    turkish_support: "Turkish support is for adult/guardian scaffolding and should not replace the English audio model.",
    numeral_or_text_policy: "No written word is required for the learner. Optional labels may be used in guardian-facing metadata only.",
    asset_status: "No audio or illustration assets are included in this editorial JSON."
  },
  sessions: [
    {
      id: "shapes-01",
      title: "First Shapes",
      duration_seconds: 300,
      new_targets: [
        "circle",
        "square",
        "triangle"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look at shapes.",
          support_tr: "\u015Eekillere bakal\u0131m.",
          interaction: "Show the three target shapes one at a time in large, uncluttered form; no response required."
        },
        {
          id: "shapes-01-circle-model",
          type: "model",
          duration_seconds: 55,
          target: "circle",
          teacher_en: "Circle. This is a circle.",
          support_tr: "Daire.",
          interaction: "Show one simple round closed shape with no corners. Play the spoken shape word twice; outline the full shape once without adding written labels."
        },
        {
          id: "shapes-01-circle-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "circle",
          teacher_en: "Listen. circle. Which picture is a circle?",
          support_tr: "Dinle. circle. Hangi resim daire?",
          choices: [
            "circle",
            "square"
          ],
          correct: "circle",
          feedback: "Yes, a circle. Let's look again.",
          interaction: "Offer two large, distinct shape choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "shapes-01-square-model",
          type: "model",
          duration_seconds: 55,
          target: "square",
          teacher_en: "Square. This is a square.",
          support_tr: "Kare.",
          interaction: "Show four equal straight sides and four right-angle corners. Play the spoken shape word twice; outline the full shape once without adding written labels."
        },
        {
          id: "shapes-01-square-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "square",
          teacher_en: "Listen. square. Which picture is a square?",
          support_tr: "Dinle. square. Hangi resim kare?",
          choices: [
            "square",
            "circle"
          ],
          correct: "square",
          feedback: "Yes, a square. Let's look again.",
          interaction: "Offer two large, distinct shape choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "shapes-01-triangle-model",
          type: "model",
          duration_seconds: 55,
          target: "triangle",
          teacher_en: "Triangle. This is a triangle.",
          support_tr: "\xDC\xE7gen.",
          interaction: "Show three straight sides and three corners. Play the spoken shape word twice; outline the full shape once without adding written labels."
        },
        {
          id: "shapes-01-triangle-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "triangle",
          teacher_en: "Listen. triangle. Which picture is a triangle?",
          support_tr: "Dinle. triangle. Hangi resim \xFC\xE7gen?",
          choices: [
            "triangle",
            "circle"
          ],
          correct: "triangle",
          feedback: "Yes, a triangle. Let's look again.",
          interaction: "Offer two large, distinct shape choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great shape spotting!",
          support_tr: "\u015Eekilleri harika buldun!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "shapes-02",
      title: "More Shapes",
      duration_seconds: 300,
      new_targets: [
        "rectangle",
        "star",
        "heart"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look at shapes.",
          support_tr: "\u015Eekillere bakal\u0131m.",
          interaction: "Show the three target shapes one at a time in large, uncluttered form; no response required."
        },
        {
          id: "shapes-02-rectangle-model",
          type: "model",
          duration_seconds: 55,
          target: "rectangle",
          teacher_en: "Rectangle. This is a rectangle.",
          support_tr: "Dikd\xF6rtgen.",
          interaction: "Show four right-angle corners; opposite sides equal; clearly longer than it is tall. Play the spoken shape word twice; outline the full shape once without adding written labels."
        },
        {
          id: "shapes-02-rectangle-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "rectangle",
          teacher_en: "Listen. rectangle. Which picture is a rectangle?",
          support_tr: "Dinle. rectangle. Hangi resim dikd\xF6rtgen?",
          choices: [
            "rectangle",
            "star"
          ],
          correct: "rectangle",
          feedback: "Yes, a rectangle. Let's look again.",
          interaction: "Offer two large, distinct shape choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "shapes-02-star-model",
          type: "model",
          duration_seconds: 55,
          target: "star",
          teacher_en: "Star. This is a star.",
          support_tr: "Y\u0131ld\u0131z.",
          interaction: "Show a simple five-point star silhouette. Play the spoken shape word twice; outline the full shape once without adding written labels."
        },
        {
          id: "shapes-02-star-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "star",
          teacher_en: "Listen. star. Which picture is a star?",
          support_tr: "Dinle. star. Hangi resim y\u0131ld\u0131z?",
          choices: [
            "star",
            "rectangle"
          ],
          correct: "star",
          feedback: "Yes, a star. Let's look again.",
          interaction: "Offer two large, distinct shape choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "shapes-02-heart-model",
          type: "model",
          duration_seconds: 55,
          target: "heart",
          teacher_en: "Heart. This is a heart.",
          support_tr: "Kalp \u015Fekli.",
          interaction: "Show a simple symmetrical heart silhouette. Play the spoken shape word twice; outline the full shape once without adding written labels."
        },
        {
          id: "shapes-02-heart-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "heart",
          teacher_en: "Listen. heart. Which picture is a heart?",
          support_tr: "Dinle. heart. Hangi resim kalp \u015Fekli?",
          choices: [
            "heart",
            "rectangle"
          ],
          correct: "heart",
          feedback: "Yes, a heart. Let's look again.",
          interaction: "Offer two large, distinct shape choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great shape spotting!",
          support_tr: "\u015Eekilleri harika buldun!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "shapes-03",
      title: "Shapes Around Us",
      duration_seconds: 300,
      new_targets: [
        "oval",
        "diamond",
        "hexagon"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look at shapes.",
          support_tr: "\u015Eekillere bakal\u0131m.",
          interaction: "Show the three target shapes one at a time in large, uncluttered form; no response required."
        },
        {
          id: "shapes-03-oval-model",
          type: "model",
          duration_seconds: 55,
          target: "oval",
          teacher_en: "Oval. This is a oval.",
          support_tr: "Oval.",
          interaction: "Show a smooth, elongated closed curve with no corners. Play the spoken shape word twice; outline the full shape once without adding written labels."
        },
        {
          id: "shapes-03-oval-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "oval",
          teacher_en: "Listen. oval. Which picture is a oval?",
          support_tr: "Dinle. oval. Hangi resim oval?",
          choices: [
            "oval",
            "diamond"
          ],
          correct: "oval",
          feedback: "Yes, a oval. Let's look again.",
          interaction: "Offer two large, distinct shape choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "shapes-03-diamond-model",
          type: "model",
          duration_seconds: 55,
          target: "diamond",
          teacher_en: "Diamond. This is a diamond.",
          support_tr: "E\u015Fkenar d\xF6rtgen (baklava dilimi g\xF6r\xFCn\xFCm\xFC).",
          interaction: "Show a clear rhombus with four equal sides and non-right angles; do not use a rotated square. Play the spoken shape word twice; outline the full shape once without adding written labels."
        },
        {
          id: "shapes-03-diamond-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "diamond",
          teacher_en: "Listen. diamond. Which picture is a diamond?",
          support_tr: "Dinle. diamond. Hangi resim e\u015Fkenar d\xF6rtgen (baklava dilimi g\xF6r\xFCn\xFCm\xFC)?",
          choices: [
            "diamond",
            "oval"
          ],
          correct: "diamond",
          feedback: "Yes, a diamond. Let's look again.",
          interaction: "Offer two large, distinct shape choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "shapes-03-hexagon-model",
          type: "model",
          duration_seconds: 55,
          target: "hexagon",
          teacher_en: "Hexagon. This is a hexagon.",
          support_tr: "Alt\u0131gen.",
          interaction: "Show a simple closed shape with six straight sides and six corners. Play the spoken shape word twice; outline the full shape once without adding written labels."
        },
        {
          id: "shapes-03-hexagon-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "hexagon",
          teacher_en: "Listen. hexagon. Which picture is a hexagon?",
          support_tr: "Dinle. hexagon. Hangi resim alt\u0131gen?",
          choices: [
            "hexagon",
            "oval"
          ],
          correct: "hexagon",
          feedback: "Yes, a hexagon. Let's look again.",
          interaction: "Offer two large, distinct shape choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great shape spotting!",
          support_tr: "\u015Eekilleri harika buldun!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "shapes-04",
      title: "Shape Review",
      duration_seconds: 270,
      new_targets: [],
      review_targets: [
        "circle",
        "square",
        "triangle",
        "rectangle",
        "star",
        "heart",
        "oval",
        "diamond",
        "hexagon"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 15,
          teacher_en: "Let's remember our shapes.",
          support_tr: "\u015Eekillerimizi hat\u0131rlayal\u0131m.",
          interaction: "Show a calm overview of all nine shape cards; no response required."
        },
        {
          id: "review-basic",
          type: "review",
          duration_seconds: 75,
          targets: [
            "circle",
            "square",
            "triangle"
          ],
          teacher_en: "Circle. Square. Triangle.",
          support_tr: "Daire. Kare. \xDC\xE7gen.",
          interaction: "Model each shape word before its two-choice visual identification prompt. No new shape is introduced."
        },
        {
          id: "review-more",
          type: "review",
          duration_seconds: 75,
          targets: [
            "rectangle",
            "star",
            "heart"
          ],
          teacher_en: "Rectangle. Star. Heart.",
          support_tr: "Dikd\xF6rtgen. Y\u0131ld\u0131z. Kalp.",
          interaction: "Model each shape word before its two-choice visual identification prompt. No new shape is introduced."
        },
        {
          id: "review-final",
          type: "review",
          duration_seconds: 75,
          targets: [
            "oval",
            "diamond",
            "hexagon"
          ],
          teacher_en: "Oval. Diamond. Hexagon.",
          support_tr: "Oval. E\u015Fkenar d\xF6rtgen. Alt\u0131gen.",
          interaction: "Model each shape word before its two-choice visual identification prompt. No new shape is introduced."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 30,
          teacher_en: "You found the shapes. Well done!",
          support_tr: "\u015Eekilleri buldun. Aferin!",
          interaction: "Warm close; no grade, rank or performance claim."
        }
      ]
    }
  ],
  editorial_review_checklist: [
    "All nine shape words are modelled clearly before the guided visual identification check.",
    "Each target illustration accurately represents its intended shape.",
    "A square is not represented as a diamond solely by rotating it.",
    "Diamond is illustrated as a rhombus with equal sides and non-right angles to avoid ambiguity with square.",
    "Oval is visibly elongated and has no corners.",
    "Hexagon has exactly six straight sides and six corners.",
    "Distractor shapes are visually distinct at first introduction.",
    "Shape examples vary in size and orientation during review without changing identity.",
    "No learner reading, writing, drawing, speaking, camera or microphone is required.",
    "A 5\u20136 and 6\u20137 developmental review should be completed before production.",
    "Audio pronunciation, geometry accuracy, illustration clarity and task usability require human QA before release."
  ],
  limitations: [
    "This is an editorial curriculum draft, not a CEFR certification or formal geometry assessment.",
    "No audio or illustration assets are included.",
    "This file is not integrated into the app runtime.",
    "The content has not been tested with children or guardians."
  ]
};

// docs/curriculum/pre-a1-food-drinks-micro-sessions-v1.json
var pre_a1_food_drinks_micro_sessions_v1_default = {
  schema_version: "1.0.0",
  content_id: "pre-a1-food-drinks-micro-sessions-v1",
  title: "Food and Drinks",
  domain: "everyday_english_vocabulary",
  level_design_label: "Pre-A1",
  target_age: {
    min: 5,
    max: 7
  },
  language: {
    learning: "en",
    scaffolding: "tr",
    voice_locale: "en-US"
  },
  status: "editorial_draft",
  instructional_intent: "Introduce nine familiar food and drink words through spoken models and clear picture recognition. Keep the learning task focused on listening and vocabulary, without requiring tasting, eating, drinking or disclosing personal food preferences.",
  learning_outcomes: [
    "Recognise nine familiar food and drink words when spoken clearly.",
    "Match each spoken word to a clear picture.",
    "Notice the difference between familiar food and drink examples through pictures and simple grouping.",
    "Review the words in a low-pressure listening activity."
  ],
  instructional_principles: {
    concrete_visuals: "Use one clear, familiar item per target picture before showing grouped examples.",
    countability_and_articles: "Model natural beginner-friendly phrases: 'an apple', 'a banana', 'an orange', 'an egg'; use 'bread', 'milk', 'water', 'cheese' and 'juice' without forcing an article.",
    categories: "Food and drink categories may be introduced in the review, but do not require memorisation of grammar or countable/uncountable rules.",
    no_personal_assumptions: "Do not assume every learner eats the same foods, follows the same diet, has access to the same foods, or can consume dairy, eggs or specific fruit.",
    language_load: "Teach one target word at a time. Avoid adding recipes, nutrition claims or complex instructions."
  },
  inclusion_and_safety: {
    food_neutrality: "Do not label foods as good, bad, clean, unhealthy or naughty. Avoid weight, body-image or dieting language.",
    allergy_and_diet_safety: "No tasting, eating, drinking, food preparation or physical food handling is part of the activity. Never ask children to try a pictured food.",
    cultural_inclusion: "Use familiar, neutral illustrations and avoid presenting one cuisine or household food practice as universal.",
    personal_disclosure: "Do not ask learners what they eat, what they have at home, or whether they can afford or access any item.",
    replay: "Learner-controlled replay for every model and prompt.",
    feedback: "Warm, neutral feedback. Incorrect choices invite another listen, never failure.",
    reading_required: false,
    writing_required: false,
    speaking_required: false,
    physical_food_required: false,
    camera_or_sensor_required: false,
    assessment_constraints: [
      "No countdowns",
      "No lives or penalty points",
      "No public ranking",
      "No speed-based scoring"
    ]
  },
  production_guidance: {
    visuals: "Use clean, recognisable illustrations with neutral backgrounds. Show the whole item clearly; avoid brand packaging and distracting garnish. For drinks, use a simple transparent cup or glass and a clearly identifiable liquid. Avoid colour-only distinction.",
    audio: "Neutral adult en-US voice; calm pace; consistent pronunciation; clean recording; no music or sound effects.",
    turkish_support: "Turkish support is for adult/guardian scaffolding and should not replace the English audio model.",
    accessibility: "Use large touch targets, high contrast and non-colour visual cues. Ensure each pair of answer pictures is distinct and unambiguous.",
    asset_status: "No audio or illustration assets are included in this editorial JSON."
  },
  sessions: [
    {
      id: "food-01",
      title: "Fruit",
      duration_seconds: 300,
      new_targets: [
        "apple",
        "banana",
        "orange"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look at food and drinks.",
          support_tr: "Yiyecek ve i\xE7eceklere bakal\u0131m.",
          interaction: "Show the three target pictures one at a time. No response or personal food disclosure is required."
        },
        {
          id: "food-01-apple-model",
          type: "model",
          duration_seconds: 55,
          target: "apple",
          teacher_en: "Apple. An apple.",
          support_tr: "Elma.",
          interaction: "Show a single clear, familiar illustration of apple. Play the spoken model twice. Use a neutral everyday presentation, without implying the learner should eat or drink it."
        },
        {
          id: "food-01-apple-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "apple",
          teacher_en: "Listen. apple. Which picture shows an apple?",
          support_tr: "Dinle. Elma. Hangi resimde elma var?",
          choices: [
            "apple",
            "banana"
          ],
          correct: "apple",
          feedback: "Yes, apple. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "food-01-banana-model",
          type: "model",
          duration_seconds: 55,
          target: "banana",
          teacher_en: "Banana. A banana.",
          support_tr: "Muz.",
          interaction: "Show a single clear, familiar illustration of banana. Play the spoken model twice. Use a neutral everyday presentation, without implying the learner should eat or drink it."
        },
        {
          id: "food-01-banana-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "banana",
          teacher_en: "Listen. banana. Which picture shows a banana?",
          support_tr: "Dinle. Muz. Hangi resimde muz var?",
          choices: [
            "banana",
            "orange"
          ],
          correct: "banana",
          feedback: "Yes, banana. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "food-01-orange-model",
          type: "model",
          duration_seconds: 55,
          target: "orange",
          teacher_en: "Orange. An orange.",
          support_tr: "Portakal.",
          interaction: "Show a single clear, familiar illustration of orange. Play the spoken model twice. Use a neutral everyday presentation, without implying the learner should eat or drink it."
        },
        {
          id: "food-01-orange-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "orange",
          teacher_en: "Listen. orange. Which picture shows an orange?",
          support_tr: "Dinle. Portakal. Hangi resimde portakal var?",
          choices: [
            "orange",
            "apple"
          ],
          correct: "orange",
          feedback: "Yes, orange. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "food-02",
      title: "Everyday Food and Drinks",
      duration_seconds: 300,
      new_targets: [
        "bread",
        "milk",
        "water"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look at food and drinks.",
          support_tr: "Yiyecek ve i\xE7eceklere bakal\u0131m.",
          interaction: "Show the three target pictures one at a time. No response or personal food disclosure is required."
        },
        {
          id: "food-02-bread-model",
          type: "model",
          duration_seconds: 55,
          target: "bread",
          teacher_en: "Bread. Bread.",
          support_tr: "Ekmek.",
          interaction: "Show a single clear, familiar illustration of bread. Play the spoken model twice. Use a neutral everyday presentation, without implying the learner should eat or drink it."
        },
        {
          id: "food-02-bread-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "bread",
          teacher_en: "Listen. bread. Which picture shows bread?",
          support_tr: "Dinle. Ekmek. Hangi resimde ekmek var?",
          choices: [
            "bread",
            "milk"
          ],
          correct: "bread",
          feedback: "Yes, bread. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "food-02-milk-model",
          type: "model",
          duration_seconds: 55,
          target: "milk",
          teacher_en: "Milk. Milk.",
          support_tr: "S\xFCt.",
          interaction: "Show a single clear, familiar illustration of milk. Play the spoken model twice. Use a neutral everyday presentation, without implying the learner should eat or drink it."
        },
        {
          id: "food-02-milk-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "milk",
          teacher_en: "Listen. milk. Which picture shows milk?",
          support_tr: "Dinle. S\xFCt. Hangi resimde s\xFCt var?",
          choices: [
            "milk",
            "water"
          ],
          correct: "milk",
          feedback: "Yes, milk. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "food-02-water-model",
          type: "model",
          duration_seconds: 55,
          target: "water",
          teacher_en: "Water. Water.",
          support_tr: "Su.",
          interaction: "Show a single clear, familiar illustration of water. Play the spoken model twice. Use a neutral everyday presentation, without implying the learner should eat or drink it."
        },
        {
          id: "food-02-water-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "water",
          teacher_en: "Listen. water. Which picture shows water?",
          support_tr: "Dinle. Su. Hangi resimde su var?",
          choices: [
            "water",
            "juice"
          ],
          correct: "water",
          feedback: "Yes, water. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "food-03",
      title: "More Food and Drinks",
      duration_seconds: 300,
      new_targets: [
        "egg",
        "cheese",
        "juice"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look at food and drinks.",
          support_tr: "Yiyecek ve i\xE7eceklere bakal\u0131m.",
          interaction: "Show the three target pictures one at a time. No response or personal food disclosure is required."
        },
        {
          id: "food-03-egg-model",
          type: "model",
          duration_seconds: 55,
          target: "egg",
          teacher_en: "Egg. An egg.",
          support_tr: "Yumurta.",
          interaction: "Show a single clear, familiar illustration of egg. Play the spoken model twice. Use a neutral everyday presentation, without implying the learner should eat or drink it."
        },
        {
          id: "food-03-egg-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "egg",
          teacher_en: "Listen. egg. Which picture shows an egg?",
          support_tr: "Dinle. Yumurta. Hangi resimde yumurta var?",
          choices: [
            "egg",
            "cheese"
          ],
          correct: "egg",
          feedback: "Yes, egg. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "food-03-cheese-model",
          type: "model",
          duration_seconds: 55,
          target: "cheese",
          teacher_en: "Cheese. Cheese.",
          support_tr: "Peynir.",
          interaction: "Show a single clear, familiar illustration of cheese. Play the spoken model twice. Use a neutral everyday presentation, without implying the learner should eat or drink it."
        },
        {
          id: "food-03-cheese-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "cheese",
          teacher_en: "Listen. cheese. Which picture shows cheese?",
          support_tr: "Dinle. Peynir. Hangi resimde peynir var?",
          choices: [
            "cheese",
            "bread"
          ],
          correct: "cheese",
          feedback: "Yes, cheese. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "food-03-juice-model",
          type: "model",
          duration_seconds: 55,
          target: "juice",
          teacher_en: "Juice. Juice.",
          support_tr: "Meyve suyu.",
          interaction: "Show a single clear, familiar illustration of juice. Play the spoken model twice. Use a neutral everyday presentation, without implying the learner should eat or drink it."
        },
        {
          id: "food-03-juice-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "juice",
          teacher_en: "Listen. juice. Which picture shows juice?",
          support_tr: "Dinle. Meyve suyu. Hangi resimde meyve suyu var?",
          choices: [
            "juice",
            "milk"
          ],
          correct: "juice",
          feedback: "Yes, juice. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "food-04",
      title: "Food and Drinks Review",
      duration_seconds: 270,
      new_targets: [],
      review_targets: [
        "apple",
        "banana",
        "orange",
        "bread",
        "milk",
        "water",
        "egg",
        "cheese",
        "juice"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 15,
          teacher_en: "Let's remember our food and drink words.",
          support_tr: "Yiyecek ve i\xE7ecek kelimelerimizi hat\u0131rlayal\u0131m.",
          interaction: "Show a calm overview of the nine picture cards; no response required."
        },
        {
          id: "review-fruit",
          type: "review",
          duration_seconds: 75,
          targets: [
            "apple",
            "banana",
            "orange"
          ],
          teacher_en: "Apple. Banana. Orange.",
          support_tr: "Elma. Muz. Portakal.",
          interaction: "Model each word before its two-choice picture identification prompt. No new word is introduced."
        },
        {
          id: "review-everyday",
          type: "review",
          duration_seconds: 75,
          targets: [
            "bread",
            "milk",
            "water"
          ],
          teacher_en: "Bread. Milk. Water.",
          support_tr: "Ekmek. S\xFCt. Su.",
          interaction: "Model each word before its two-choice picture identification prompt. No new word is introduced."
        },
        {
          id: "review-more",
          type: "review",
          duration_seconds: 75,
          targets: [
            "egg",
            "cheese",
            "juice"
          ],
          teacher_en: "Egg. Cheese. Juice.",
          support_tr: "Yumurta. Peynir. Meyve suyu.",
          interaction: "Model each word before its two-choice picture identification prompt. No new word is introduced."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 30,
          teacher_en: "You listened carefully. Well done!",
          support_tr: "Dikkatle dinledin. Aferin!",
          interaction: "Warm close; no grade, rank or performance claim."
        }
      ]
    }
  ],
  editorial_review_checklist: [
    "All nine target words are modelled before their guided two-choice checks.",
    "English phrases use natural beginner-level article forms where appropriate.",
    "Bread, milk, water, cheese and juice are not incorrectly forced into 'a/an' phrases.",
    "Each image clearly depicts the target without brand marks or unnecessary context.",
    "No tasting, eating, drinking, food handling or food preparation is required.",
    "No learner is asked to disclose personal diet, allergy, income or household food information.",
    "No food is labelled morally good or bad, and no weight or body-image messages appear.",
    "The review session includes only previously modelled target words.",
    "A 5\u20136 and 6\u20137 developmental review should be completed before production.",
    "Audio pronunciation, image clarity, cultural neutrality and task usability require human QA before release."
  ],
  limitations: [
    "This is an editorial curriculum draft, not a CEFR certification or nutrition education resource.",
    "No audio or illustration assets are included.",
    "This file is not integrated into the app runtime.",
    "The content has not been tested with children or guardians."
  ]
};

// docs/curriculum/pre-a1-clothes-micro-sessions-v1.json
var pre_a1_clothes_micro_sessions_v1_default = {
  schema_version: "1.0.0",
  content_id: "pre-a1-clothes-micro-sessions-v1",
  title: "Clothes",
  domain: "everyday_english_vocabulary",
  level_design_label: "Pre-A1",
  target_age: {
    min: 5,
    max: 7
  },
  language: {
    learning: "en",
    scaffolding: "tr",
    voice_locale: "en-US"
  },
  status: "editorial_draft",
  instructional_intent: "Introduce nine familiar clothing words through spoken models and clear picture recognition. Teach clothing vocabulary without prescribing gender roles, fashion preferences, family resources or what a child should wear.",
  learning_outcomes: [
    "Recognise nine familiar clothing words when spoken clearly.",
    "Match each spoken word to a clear clothing illustration.",
    "Distinguish selected clothing items through simple visual features.",
    "Review the words in a low-pressure listening activity."
  ],
  vocabulary_notes: [
    {
      word: "shirt",
      part_of_speech: "noun",
      number: "singular",
      article_model: "a shirt",
      note: "Use a neutral everyday shirt illustration."
    },
    {
      word: "trousers",
      part_of_speech: "noun",
      number: "plural",
      article_model: "trousers",
      note: "British English term; common US equivalent is 'pants'. Keep 'trousers' as the target word for this sequence and optionally expose 'pants' in guardian notes, not as a second target."
    },
    {
      word: "dress",
      part_of_speech: "noun",
      number: "singular",
      article_model: "a dress",
      note: "Present as one clothing option, not as clothing only for a particular gender."
    },
    {
      word: "shoes",
      part_of_speech: "noun",
      number: "plural",
      article_model: "shoes",
      note: "Teach as a pair; do not force the singular 'shoe' in this target."
    },
    {
      word: "socks",
      part_of_speech: "noun",
      number: "plural",
      article_model: "socks",
      note: "Teach as a pair; avoid requiring the learner to remove footwear."
    },
    {
      word: "hat",
      part_of_speech: "noun",
      number: "singular",
      article_model: "a hat",
      note: "Use a simple everyday hat rather than a culturally specific costume."
    },
    {
      word: "coat",
      part_of_speech: "noun",
      number: "singular",
      article_model: "a coat",
      note: "Longer outerwear; distinguish from the shorter jacket by visual shape, not by a rigid length rule."
    },
    {
      word: "jacket",
      part_of_speech: "noun",
      number: "singular",
      article_model: "a jacket",
      note: "Shorter outerwear example; jacket styles vary."
    },
    {
      word: "skirt",
      part_of_speech: "noun",
      number: "singular",
      article_model: "a skirt",
      note: "Present as one clothing option, not as clothing only for a particular gender."
    }
  ],
  instructional_principles: {
    concrete_visuals: "Begin with a single isolated item on a plain background before showing clothing in everyday contexts.",
    language_load: "Teach one target word at a time. Model singular and plural forms naturally without formal grammar explanations.",
    distinction: "Where two items are similar, such as coat and jacket, use clear visual examples and avoid presenting a single style as universal.",
    cultural_inclusion: "Clothing styles vary across cultures, climates, families and personal preferences. Avoid treating one style as the standard.",
    no_personal_assumptions: "Do not assume what the learner owns, wears, can afford, prefers or is expected to wear."
  },
  accessibility_and_safety: {
    dignity: "Do not comment on body shape, attractiveness, size, gender expression or fashion choices.",
    privacy: "Do not ask learners to photograph themselves, show their clothing, disclose household resources or identify what they own.",
    physical_activity: "No changing clothes, removing shoes or touching clothing is required.",
    weather: "Do not imply that a single clothing choice is always required for a particular weather condition; use context-sensitive examples.",
    replay: "Learner-controlled replay for every model and prompt.",
    feedback: "Warm, neutral feedback. Incorrect choices invite another listen, never failure.",
    reading_required: false,
    writing_required: false,
    speaking_required: false,
    physical_items_required: false,
    camera_or_sensor_required: false,
    assessment_constraints: [
      "No countdowns",
      "No lives or penalty points",
      "No public ranking",
      "No speed-based scoring"
    ]
  },
  production_guidance: {
    visuals: "Use simple, inclusive illustrations of clothing items displayed flat or on neutral mannequins. Avoid body-focused imagery, brand logos, prices, uniforms tied to specific institutions, and gender-coded colour conventions. Use shape and construction details rather than colour alone.",
    audio: "Neutral adult en-US voice; calm pace; consistent pronunciation; clean recording; no music or sound effects.",
    pronunciation: "Use a consistent en-US voice. Preserve the British English target 'trousers' and optionally include the US synonym 'pants' only in adult-facing notes.",
    turkish_support: "Turkish support is for adult/guardian scaffolding and should not replace the English audio model.",
    accessibility: "Use large touch targets, high contrast and non-colour visual cues. Ensure each answer pair is visually distinct.",
    asset_status: "No audio or illustration assets are included in this editorial JSON."
  },
  sessions: [
    {
      id: "clothes-01",
      title: "Everyday Clothes",
      duration_seconds: 300,
      new_targets: [
        "shirt",
        "trousers",
        "dress"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look at clothes.",
          support_tr: "Giysilere bakal\u0131m.",
          interaction: "Show the three target clothing illustrations one at a time. No response or personal clothing disclosure is required."
        },
        {
          id: "clothes-01-shirt-model",
          type: "model",
          duration_seconds: 55,
          target: "shirt",
          teacher_en: "Shirt. A shirt.",
          support_tr: "G\xF6mlek / \xFCst.",
          pronunciation_ipa: "/\u0283\u025D\u02D0t/",
          interaction: "Show a simple everyday shirt shown flat, front-facing, with sleeves and collar clearly visible. Play the spoken word twice. Do not show brand names, prices or written labels."
        },
        {
          id: "clothes-01-shirt-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "shirt",
          teacher_en: "Listen. shirt. Which picture shows shirt?",
          support_tr: "Dinle. shirt. Hangi resim g\xF6mlek / \xFCst g\xF6steriyor?",
          choices: [
            "shirt",
            "dress"
          ],
          correct: "shirt",
          feedback: "Yes, shirt. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "clothes-01-trousers-model",
          type: "model",
          duration_seconds: 55,
          target: "trousers",
          teacher_en: "Trousers. Trousers.",
          support_tr: "Pantolon.",
          pronunciation_ipa: "/\u02C8tra\u028Az\u0259rz/",
          interaction: "Show a pair of full-length trousers shown flat with two separate legs clearly visible. Play the spoken word twice. Do not show brand names, prices or written labels."
        },
        {
          id: "clothes-01-trousers-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "trousers",
          teacher_en: "Listen. trousers. Which picture shows trousers?",
          support_tr: "Dinle. trousers. Hangi resim pantolon g\xF6steriyor?",
          choices: [
            "trousers",
            "skirt"
          ],
          correct: "trousers",
          feedback: "Yes, trousers. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "clothes-01-dress-model",
          type: "model",
          duration_seconds: 55,
          target: "dress",
          teacher_en: "Dress. A dress.",
          support_tr: "Elbise.",
          pronunciation_ipa: "/dres/",
          interaction: "Show a simple dress shown flat, with upper body and skirt section clearly visible. Play the spoken word twice. Do not show brand names, prices or written labels."
        },
        {
          id: "clothes-01-dress-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "dress",
          teacher_en: "Listen. dress. Which picture shows dress?",
          support_tr: "Dinle. dress. Hangi resim elbise g\xF6steriyor?",
          choices: [
            "dress",
            "shirt"
          ],
          correct: "dress",
          feedback: "Yes, dress. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "clothes-02",
      title: "Shoes and Accessories",
      duration_seconds: 300,
      new_targets: [
        "shoes",
        "socks",
        "hat"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look at clothes.",
          support_tr: "Giysilere bakal\u0131m.",
          interaction: "Show the three target clothing illustrations one at a time. No response or personal clothing disclosure is required."
        },
        {
          id: "clothes-02-shoes-model",
          type: "model",
          duration_seconds: 55,
          target: "shoes",
          teacher_en: "Shoes. Shoes.",
          support_tr: "Ayakkab\u0131lar.",
          pronunciation_ipa: "/\u0283u\u02D0z/",
          interaction: "Show a pair of shoes shown side by side, clearly distinct from socks. Play the spoken word twice. Do not show brand names, prices or written labels."
        },
        {
          id: "clothes-02-shoes-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "shoes",
          teacher_en: "Listen. shoes. Which picture shows shoes?",
          support_tr: "Dinle. shoes. Hangi resim ayakkab\u0131lar g\xF6steriyor?",
          choices: [
            "shoes",
            "socks"
          ],
          correct: "shoes",
          feedback: "Yes, shoes. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "clothes-02-socks-model",
          type: "model",
          duration_seconds: 55,
          target: "socks",
          teacher_en: "Socks. Socks.",
          support_tr: "\xC7oraplar.",
          pronunciation_ipa: "/s\u0251\u02D0ks/",
          interaction: "Show a pair of socks shown side by side, without feet or body parts required. Play the spoken word twice. Do not show brand names, prices or written labels."
        },
        {
          id: "clothes-02-socks-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "socks",
          teacher_en: "Listen. socks. Which picture shows socks?",
          support_tr: "Dinle. socks. Hangi resim \xE7oraplar g\xF6steriyor?",
          choices: [
            "socks",
            "shoes"
          ],
          correct: "socks",
          feedback: "Yes, socks. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "clothes-02-hat-model",
          type: "model",
          duration_seconds: 55,
          target: "hat",
          teacher_en: "Hat. A hat.",
          support_tr: "\u015Eapka.",
          pronunciation_ipa: "/h\xE6t/",
          interaction: "Show a simple everyday hat with a clearly visible brim or crown. Play the spoken word twice. Do not show brand names, prices or written labels."
        },
        {
          id: "clothes-02-hat-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "hat",
          teacher_en: "Listen. hat. Which picture shows hat?",
          support_tr: "Dinle. hat. Hangi resim \u015Fapka g\xF6steriyor?",
          choices: [
            "hat",
            "coat"
          ],
          correct: "hat",
          feedback: "Yes, hat. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "clothes-03",
      title: "Clothes for Different Weather",
      duration_seconds: 300,
      new_targets: [
        "coat",
        "jacket",
        "skirt"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look at clothes.",
          support_tr: "Giysilere bakal\u0131m.",
          interaction: "Show the three target clothing illustrations one at a time. No response or personal clothing disclosure is required."
        },
        {
          id: "clothes-03-coat-model",
          type: "model",
          duration_seconds: 55,
          target: "coat",
          teacher_en: "Coat. A coat.",
          support_tr: "Palto / kaban.",
          pronunciation_ipa: "/ko\u028At/",
          interaction: "Show a longer outer coat shown flat, with front opening and sleeves clearly visible. Play the spoken word twice. Do not show brand names, prices or written labels."
        },
        {
          id: "clothes-03-coat-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "coat",
          teacher_en: "Listen. coat. Which picture shows coat?",
          support_tr: "Dinle. coat. Hangi resim palto / kaban g\xF6steriyor?",
          choices: [
            "coat",
            "jacket"
          ],
          correct: "coat",
          feedback: "Yes, coat. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "clothes-03-jacket-model",
          type: "model",
          duration_seconds: 55,
          target: "jacket",
          teacher_en: "Jacket. A jacket.",
          support_tr: "Ceket.",
          pronunciation_ipa: "/\u02C8d\u0292\xE6k\u026At/",
          interaction: "Show a shorter outer jacket shown flat, clearly shorter than the coat illustration. Play the spoken word twice. Do not show brand names, prices or written labels."
        },
        {
          id: "clothes-03-jacket-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "jacket",
          teacher_en: "Listen. jacket. Which picture shows jacket?",
          support_tr: "Dinle. jacket. Hangi resim ceket g\xF6steriyor?",
          choices: [
            "jacket",
            "coat"
          ],
          correct: "jacket",
          feedback: "Yes, jacket. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "clothes-03-skirt-model",
          type: "model",
          duration_seconds: 55,
          target: "skirt",
          teacher_en: "Skirt. A skirt.",
          support_tr: "Etek.",
          pronunciation_ipa: "/sk\u025D\u02D0t/",
          interaction: "Show a simple skirt shown flat, with a clear waistband and hem. Play the spoken word twice. Do not show brand names, prices or written labels."
        },
        {
          id: "clothes-03-skirt-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "skirt",
          teacher_en: "Listen. skirt. Which picture shows skirt?",
          support_tr: "Dinle. skirt. Hangi resim etek g\xF6steriyor?",
          choices: [
            "skirt",
            "trousers"
          ],
          correct: "skirt",
          feedback: "Yes, skirt. Let's look and listen again.",
          interaction: "Offer two large, uncluttered picture choices with equal visual prominence. No time limit; replay is available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "clothes-04",
      title: "Clothes Review",
      duration_seconds: 270,
      new_targets: [],
      review_targets: [
        "shirt",
        "trousers",
        "dress",
        "shoes",
        "socks",
        "hat",
        "coat",
        "jacket",
        "skirt"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 15,
          teacher_en: "Let's remember our clothes words.",
          support_tr: "Giysi kelimelerimizi hat\u0131rlayal\u0131m.",
          interaction: "Show a calm overview of all nine clothing cards; no response required."
        },
        {
          id: "review-everyday",
          type: "review",
          duration_seconds: 75,
          targets: [
            "shirt",
            "trousers",
            "dress"
          ],
          teacher_en: "Shirt. Trousers. Dress.",
          support_tr: "G\xF6mlek. Pantolon. Elbise.",
          interaction: "Model each word before its two-choice picture identification prompt. No new word is introduced."
        },
        {
          id: "review-accessories",
          type: "review",
          duration_seconds: 75,
          targets: [
            "shoes",
            "socks",
            "hat"
          ],
          teacher_en: "Shoes. Socks. Hat.",
          support_tr: "Ayakkab\u0131lar. \xC7oraplar. \u015Eapka.",
          interaction: "Model each word before its two-choice picture identification prompt. No new word is introduced."
        },
        {
          id: "review-outerwear",
          type: "review",
          duration_seconds: 75,
          targets: [
            "coat",
            "jacket",
            "skirt"
          ],
          teacher_en: "Coat. Jacket. Skirt.",
          support_tr: "Kaban. Ceket. Etek.",
          interaction: "Model each word before its two-choice picture identification prompt. No new word is introduced."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 30,
          teacher_en: "You listened carefully. Well done!",
          support_tr: "Dikkatle dinledin. Aferin!",
          interaction: "Warm close; no grade, rank or performance claim."
        }
      ]
    }
  ],
  editorial_review_checklist: [
    "All nine target words are modelled before their guided two-choice checks.",
    "Singular and plural forms are represented and spoken consistently.",
    "The term 'trousers' is retained as the target; 'pants' is documented as a US synonym only.",
    "Shoes and socks are shown as pairs and not confused with the singular forms.",
    "Coat and jacket illustrations are clearly distinguishable without implying fixed universal styles.",
    "Dress and skirt are not gender-restricted in the illustrations or teacher language.",
    "No body judgement, fashion judgement, income assumption or clothing ownership disclosure appears.",
    "No learner is asked to change clothes, remove footwear, show their body or use a camera.",
    "The review session includes only previously modelled target words.",
    "A 5\u20136 and 6\u20137 developmental review should be completed before production.",
    "Audio pronunciation, illustration clarity, cultural neutrality and task usability require human QA before release."
  ],
  limitations: [
    "This is an editorial curriculum draft, not a CEFR certification.",
    "No audio or illustration assets are included.",
    "This file is not integrated into the app runtime.",
    "The content has not been tested with children or guardians."
  ]
};

// docs/curriculum/pre-a1-toys-micro-sessions-v1.json
var pre_a1_toys_micro_sessions_v1_default = {
  schema_version: "1.0.0",
  content_id: "pre-a1-toys-micro-sessions-v1",
  title: {
    en: "Playtime and Toys",
    tr: "Oyun Zaman\u0131 ve Oyuncaklar"
  },
  domain: "everyday_english_vocabulary",
  level_design_label: "Pre-A1",
  target_age: {
    min: 5,
    max: 7
  },
  language: {
    learning: "en",
    scaffolding: "tr",
    voice_locale: "en-US"
  },
  status: "editorial_draft",
  instructional_intent: "Introduce nine familiar toy and play-object words through short spoken models and clear picture recognition. Do not assume a learner owns any particular toy or has access to specific play materials.",
  learning_outcomes: [
    "Recognise nine familiar toy words when spoken clearly.",
    "Match each spoken word to a clear illustration.",
    "Distinguish selected toys through simple visual features.",
    "Review the words in a low-pressure listening activity."
  ],
  vocabulary_notes: [
    {
      word: "ball",
      part_of_speech: "noun",
      article_model: "a ball",
      note: "Use a simple round ball; do not imply a particular sport."
    },
    {
      word: "doll",
      part_of_speech: "noun",
      article_model: "a doll",
      note: "Show a culturally varied, non-stereotyped play figure."
    },
    {
      word: "teddy bear",
      part_of_speech: "noun",
      article_model: "a teddy bear",
      note: "Treat as a two-word lexical item."
    },
    {
      word: "car",
      part_of_speech: "noun",
      article_model: "a toy car",
      note: "Contextualise clearly as a toy vehicle, not a real car."
    },
    {
      word: "train",
      part_of_speech: "noun",
      article_model: "a toy train",
      note: "Show a simple toy train; avoid brand-specific designs."
    },
    {
      word: "blocks",
      part_of_speech: "noun",
      article_model: "blocks",
      note: "Plural target; show several simple building blocks."
    },
    {
      word: "kite",
      part_of_speech: "noun",
      article_model: "a kite",
      note: "Show a kite in a safe open outdoor illustration; no activity instruction."
    },
    {
      word: "puzzle",
      part_of_speech: "noun",
      article_model: "a puzzle",
      note: "Show a small, age-appropriate jigsaw puzzle."
    },
    {
      word: "robot",
      part_of_speech: "noun",
      article_model: "a toy robot",
      note: "Use a friendly, non-threatening toy robot illustration."
    }
  ],
  instructional_principles: {
    concrete_visuals: "Use one isolated, recognisable toy illustration on a plain background before showing a play context.",
    language_load: "Teach one target at a time; keep teacher language short and repeat the target naturally.",
    distinction: "Use strong silhouette and shape differences between choices; avoid colour-only distinctions.",
    inclusion: "Do not imply that every child owns toys or has access to the same materials. Include varied play contexts without socioeconomic assumptions.",
    no_personal_assumptions: "Do not ask learners to list, photograph, bring, or show possessions."
  },
  accessibility_and_safety: {
    dignity: "Do not judge toys, interests, family resources, or play preferences.",
    privacy: "Do not request photographs, home details, or disclosure of possessions.",
    physical_activity: "No physical toy or household object is required; no throwing, running, flying or handling activity is assigned.",
    replay: "Learner-controlled replay for every model and prompt.",
    feedback: "Warm, neutral feedback. Incorrect choices invite another listen.",
    reading_required: false,
    writing_required: false,
    speaking_required: false,
    physical_items_required: false,
    camera_or_sensor_required: false,
    assessment_constraints: [
      "No countdowns",
      "No lives or penalty points",
      "No public ranking",
      "No speed-based scoring"
    ]
  },
  production_guidance: {
    visuals: "Use original, simple, inclusive illustrations on uncluttered backgrounds. Avoid logos, licensed characters, prices, gender-coded colour conventions and small hazardous parts.",
    audio: "Neutral adult en-US voice; calm pace; consistent pronunciation; clean recording; no music or sound effects.",
    pronunciation: "Keep 'teddy bear' as a two-word target. Model plural 'blocks' naturally without formal grammar explanation.",
    turkish_support: "Turkish support is for adult/guardian scaffolding and should not replace the English audio model.",
    accessibility: "Large touch targets, high contrast and non-colour visual cues. Each pair must be clearly distinguishable.",
    asset_status: "No audio or illustration assets are included in this editorial JSON."
  },
  sessions: [
    {
      id: "toys-01",
      title: "Things to Play With",
      duration_seconds: 300,
      new_targets: [
        "ball",
        "doll",
        "teddy bear"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's discover some toys.",
          support_tr: "Baz\u0131 oyuncaklar\u0131 ke\u015Ffedelim.",
          interaction: "Show the three target illustrations one at a time. No response or possession disclosure is required."
        },
        {
          id: "toys-01-ball-model",
          type: "model",
          duration_seconds: 55,
          target: "ball",
          teacher_en: "Ball. A ball.",
          support_tr: "Top.",
          pronunciation_ipa: "/b\u0254\u02D0l/",
          interaction: "Show one plain, round toy ball. Play the spoken word twice; no real ball is needed."
        },
        {
          id: "toys-01-ball-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "ball",
          teacher_en: "Listen. Ball. Which picture shows a ball?",
          support_tr: "Dinle. Ball. Hangi resim top g\xF6steriyor?",
          choices: [
            "ball",
            "doll"
          ],
          correct: "ball",
          feedback: "Yes, ball. Let's look and listen again.",
          interaction: "Offer two large picture choices with equal prominence; no time limit and replay available."
        },
        {
          id: "toys-01-doll-model",
          type: "model",
          duration_seconds: 55,
          target: "doll",
          teacher_en: "Doll. A doll.",
          support_tr: "Oyuncak bebek.",
          pronunciation_ipa: "/d\u0251\u02D0l/",
          interaction: "Show a friendly, culturally varied toy doll illustration without gender stereotypes. Play twice."
        },
        {
          id: "toys-01-doll-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "doll",
          teacher_en: "Listen. Doll. Which picture shows a doll?",
          support_tr: "Dinle. Doll. Hangi resim oyuncak bebek g\xF6steriyor?",
          choices: [
            "doll",
            "teddy bear"
          ],
          correct: "doll",
          feedback: "Yes, doll. Let's look and listen again.",
          interaction: "Offer two large, uncluttered choices; replay available."
        },
        {
          id: "toys-01-teddy-model",
          type: "model",
          duration_seconds: 55,
          target: "teddy bear",
          teacher_en: "Teddy bear. A teddy bear.",
          support_tr: "Oyuncak ay\u0131.",
          pronunciation_ipa: "/\u02C8tedi ber/",
          interaction: "Show a simple soft toy bear with a clear bear silhouette. Play the complete two-word phrase twice."
        },
        {
          id: "toys-01-teddy-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "teddy bear",
          teacher_en: "Listen. Teddy bear. Which picture shows a teddy bear?",
          support_tr: "Dinle. Teddy bear. Hangi resim oyuncak ay\u0131 g\xF6steriyor?",
          choices: [
            "teddy bear",
            "ball"
          ],
          correct: "teddy bear",
          feedback: "Yes, teddy bear. Let's look and listen again.",
          interaction: "Offer two large, uncluttered choices; replay available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Great listening!",
          support_tr: "Harika dinledin!",
          interaction: "End calmly; no score or speed judgement."
        }
      ]
    },
    {
      id: "toys-02",
      title: "Little Toy Vehicles",
      duration_seconds: 300,
      new_targets: [
        "car",
        "train",
        "blocks"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Let's look at more toys.",
          support_tr: "Daha fazla oyunca\u011Fa bakal\u0131m.",
          interaction: "Show the three target illustrations one at a time."
        },
        {
          id: "toys-02-car-model",
          type: "model",
          duration_seconds: 55,
          target: "car",
          teacher_en: "Car. A toy car.",
          support_tr: "Oyuncak araba.",
          pronunciation_ipa: "/k\u0251\u02D0r/",
          interaction: "Show a small toy car clearly, not a real vehicle. Play twice."
        },
        {
          id: "toys-02-car-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "car",
          teacher_en: "Listen. Car. Which picture shows a toy car?",
          support_tr: "Dinle. Car. Hangi resim oyuncak araba g\xF6steriyor?",
          choices: [
            "car",
            "train"
          ],
          correct: "car",
          feedback: "Yes, car. Let's listen again.",
          interaction: "Two large picture choices; replay available."
        },
        {
          id: "toys-02-train-model",
          type: "model",
          duration_seconds: 55,
          target: "train",
          teacher_en: "Train. A toy train.",
          support_tr: "Oyuncak tren.",
          pronunciation_ipa: "/tre\u026An/",
          interaction: "Show a simple toy train with connected carriages. Play twice."
        },
        {
          id: "toys-02-train-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "train",
          teacher_en: "Listen. Train. Which picture shows a train?",
          support_tr: "Dinle. Train. Hangi resim tren g\xF6steriyor?",
          choices: [
            "train",
            "car"
          ],
          correct: "train",
          feedback: "Yes, train. Let's look again.",
          interaction: "Two large picture choices; replay available."
        },
        {
          id: "toys-02-blocks-model",
          type: "model",
          duration_seconds: 55,
          target: "blocks",
          teacher_en: "Blocks. Blocks.",
          support_tr: "Yap\u0131 bloklar\u0131.",
          pronunciation_ipa: "/bl\u0251\u02D0ks/",
          interaction: "Show several large, simple building blocks with different shapes. Play twice."
        },
        {
          id: "toys-02-blocks-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "blocks",
          teacher_en: "Listen. Blocks. Which picture shows blocks?",
          support_tr: "Dinle. Blocks. Hangi resim yap\u0131 bloklar\u0131n\u0131 g\xF6steriyor?",
          choices: [
            "blocks",
            "train"
          ],
          correct: "blocks",
          feedback: "Yes, blocks. Well done listening.",
          interaction: "Two large picture choices; replay available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "Well done!",
          support_tr: "Aferin!",
          interaction: "End calmly."
        }
      ]
    },
    {
      id: "toys-03",
      title: "More Playtime Words",
      duration_seconds: 300,
      new_targets: [
        "kite",
        "puzzle",
        "robot"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 20,
          teacher_en: "Ready for three more words?",
          support_tr: "\xDC\xE7 kelime daha \xF6\u011Frenmeye haz\u0131r m\u0131s\u0131n?",
          interaction: "Show the three target illustrations."
        },
        {
          id: "toys-03-kite-model",
          type: "model",
          duration_seconds: 55,
          target: "kite",
          teacher_en: "Kite. A kite.",
          support_tr: "U\xE7urtma.",
          pronunciation_ipa: "/ka\u026At/",
          interaction: "Show a simple diamond-shaped kite with a tail in an illustration. No flying activity is required."
        },
        {
          id: "toys-03-kite-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "kite",
          teacher_en: "Listen. Kite. Which picture shows a kite?",
          support_tr: "Dinle. Kite. Hangi resim u\xE7urtma g\xF6steriyor?",
          choices: [
            "kite",
            "puzzle"
          ],
          correct: "kite",
          feedback: "Yes, kite. Let's listen again.",
          interaction: "Two large picture choices; replay available."
        },
        {
          id: "toys-03-puzzle-model",
          type: "model",
          duration_seconds: 55,
          target: "puzzle",
          teacher_en: "Puzzle. A puzzle.",
          support_tr: "Yapboz.",
          pronunciation_ipa: "/\u02C8p\u028Cz\u0259l/",
          interaction: "Show a small, age-appropriate jigsaw puzzle with several large pieces. Play twice."
        },
        {
          id: "toys-03-puzzle-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "puzzle",
          teacher_en: "Listen. Puzzle. Which picture shows a puzzle?",
          support_tr: "Dinle. Puzzle. Hangi resim yapboz g\xF6steriyor?",
          choices: [
            "puzzle",
            "robot"
          ],
          correct: "puzzle",
          feedback: "Yes, puzzle. Well done.",
          interaction: "Two large picture choices; replay available."
        },
        {
          id: "toys-03-robot-model",
          type: "model",
          duration_seconds: 55,
          target: "robot",
          teacher_en: "Robot. A toy robot.",
          support_tr: "Oyuncak robot.",
          pronunciation_ipa: "/\u02C8ro\u028Ab\u0251\u02D0t/",
          interaction: "Show a friendly, rounded toy robot with a welcoming expression. Play twice."
        },
        {
          id: "toys-03-robot-check",
          type: "guided_choice",
          duration_seconds: 35,
          target: "robot",
          teacher_en: "Listen. Robot. Which picture shows a robot?",
          support_tr: "Dinle. Robot. Hangi resim robot g\xF6steriyor?",
          choices: [
            "robot",
            "kite"
          ],
          correct: "robot",
          feedback: "Yes, robot. Great listening.",
          interaction: "Two large picture choices; replay available."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 10,
          teacher_en: "You did it!",
          support_tr: "Ba\u015Fard\u0131n!",
          interaction: "End calmly."
        }
      ]
    },
    {
      id: "toys-04",
      title: "Toys Review",
      duration_seconds: 270,
      new_targets: [],
      review_targets: [
        "ball",
        "doll",
        "teddy bear",
        "car",
        "train",
        "blocks",
        "kite",
        "puzzle",
        "robot"
      ],
      phases: [
        {
          id: "welcome",
          type: "welcome",
          duration_seconds: 15,
          teacher_en: "Let's remember our toy words.",
          support_tr: "Oyuncak kelimelerimizi hat\u0131rlayal\u0131m.",
          interaction: "Show a calm overview of all nine picture cards."
        },
        {
          id: "review-playthings",
          type: "review",
          duration_seconds: 75,
          targets: [
            "ball",
            "doll",
            "teddy bear"
          ],
          teacher_en: "Ball. Doll. Teddy bear.",
          support_tr: "Top. Oyuncak bebek. Oyuncak ay\u0131.",
          interaction: "Model each word before its two-choice picture identification prompt. No new word."
        },
        {
          id: "review-vehicles-building",
          type: "review",
          duration_seconds: 75,
          targets: [
            "car",
            "train",
            "blocks"
          ],
          teacher_en: "Car. Train. Blocks.",
          support_tr: "Oyuncak araba. Tren. Yap\u0131 bloklar\u0131.",
          interaction: "Model each word before its two-choice picture identification prompt. No new word."
        },
        {
          id: "review-creative-play",
          type: "review",
          duration_seconds: 75,
          targets: [
            "kite",
            "puzzle",
            "robot"
          ],
          teacher_en: "Kite. Puzzle. Robot.",
          support_tr: "U\xE7urtma. Yapboz. Robot.",
          interaction: "Model each word before its two-choice picture identification prompt. No new word."
        },
        {
          id: "goodbye",
          type: "close",
          duration_seconds: 30,
          teacher_en: "You listened carefully. Well done!",
          support_tr: "Dikkatle dinledin. Aferin!",
          interaction: "Warm close; no grade, rank or performance claim."
        }
      ]
    }
  ],
  editorial_review_checklist: [
    "All nine targets are concrete and suitable for picture recognition.",
    "Each new target is modelled before its guided check.",
    "Every session duration equals the sum of its phase durations.",
    "Review session introduces no new vocabulary.",
    "No activity assumes toy ownership or requires physical materials.",
    "No branded or copyrighted character is required.",
    "Audio and illustration assets remain to be produced and reviewed."
  ],
  limitations: [
    "Editorial draft only; not connected to the application runtime.",
    "No production audio, illustrations, animation or interactive assets are included.",
    "Requires independent child-language specialist review and age-appropriate usability testing.",
    "No claim of CEFR certification or validated learning outcomes is made."
  ]
};

// docs/curriculum/pre-a1-colors-micro-sessions-v1.json
var pre_a1_colors_micro_sessions_v1_default = {
  schema_version: "1.0.0",
  content_id: "pre-a1-colors-micro-sessions-v1",
  title: {
    en: "Colors Around Us",
    tr: "\xC7evremizdeki Renkler"
  },
  target_age_band: "5-7",
  language: "English",
  support_language: "Turkish",
  cefr_design_label: "Pre-A1",
  status: "editorial_draft",
  release_status: "not_yet_integrated_or_child_tested",
  design_principles: {
    session_duration_minutes: {
      min: 4,
      max: 6
    },
    maximum_new_spoken_targets_per_session: 3,
    independent_reading_required: false,
    independent_writing_required: false,
    speaking_required: false,
    replay_learner_controlled: true,
    assessment: "formative_picture_choice",
    feedback: "warm_specific_non_punitive",
    no_countdown_or_lives: true
  },
  modules: [
    {
      id: "pre-a1-colors",
      title: {
        en: "Colors",
        tr: "Renkler"
      },
      learning_outcomes: [
        {
          en: "Recognize and select the spoken names of familiar colors.",
          tr: "Tan\u0131d\u0131k renklerin \u0130ngilizce s\xF6yleni\u015Fini tan\u0131r ve do\u011Fru rengi se\xE7er."
        },
        {
          en: "Connect a spoken color word with a clear colored object.",
          tr: "Duydu\u011Fu renk kelimesini belirgin renkteki bir nesneyle e\u015Fle\u015Ftirir."
        }
      ],
      sessions: [
        {
          id: "colors-01",
          title: {
            en: "Red, Blue, Yellow",
            tr: "K\u0131rm\u0131z\u0131, Mavi, Sar\u0131"
          },
          duration_seconds: 300,
          new_targets: [
            {
              id: "red",
              en: "red",
              tr: "k\u0131rm\u0131z\u0131",
              pronunciation: "/red/"
            },
            {
              id: "blue",
              en: "blue",
              tr: "mavi",
              pronunciation: "/blu\u02D0/"
            },
            {
              id: "yellow",
              en: "yellow",
              tr: "sar\u0131",
              pronunciation: "/\u02C8jelo\u028A/"
            }
          ],
          prerequisite_targets: [],
          timeline: [
            {
              id: "welcome",
              stage: "greeting",
              seconds: 20,
              teacher_en: "Hello, friend! Let's look at colors.",
              support_tr: "Merhaba! Haydi renklere bakal\u0131m.",
              learner_action: "Dinler ve renk kartlar\u0131na bakar."
            },
            {
              id: "model-red",
              stage: "model",
              seconds: 35,
              target: "red",
              teacher_en: "Look! Red. Red.",
              support_tr: "Bak! K\u0131rm\u0131z\u0131.",
              learner_action: "K\u0131rm\u0131z\u0131 kart\u0131 inceler; yan\u0131t vermesi istenmez."
            },
            {
              id: "model-blue",
              stage: "model",
              seconds: 35,
              target: "blue",
              teacher_en: "Look! Blue. Blue.",
              support_tr: "Bak! Mavi.",
              learner_action: "Mavi kart\u0131 inceler; yan\u0131t vermesi istenmez."
            },
            {
              id: "model-yellow",
              stage: "model",
              seconds: 35,
              target: "yellow",
              teacher_en: "Look! Yellow. Yellow.",
              support_tr: "Bak! Sar\u0131.",
              learner_action: "Sar\u0131 kart\u0131 inceler; yan\u0131t vermesi istenmez."
            },
            {
              id: "guided-red",
              stage: "guided_choice",
              seconds: 40,
              target: "red",
              teacher_en: "Can you find red?",
              support_tr: "K\u0131rm\u0131z\u0131 olan\u0131 bulabilir misin?",
              options: [
                "red",
                "blue"
              ],
              correct: "red",
              feedback_correct_en: "Yes! You found red.",
              feedback_retry_en: "Let's listen again. Red.",
              learner_action: "\u0130ki b\xFCy\xFCk renk kart\u0131ndan birine dokunur."
            },
            {
              id: "guided-blue",
              stage: "guided_choice",
              seconds: 40,
              target: "blue",
              teacher_en: "Can you find blue?",
              support_tr: "Mavi olan\u0131 bulabilir misin?",
              options: [
                "yellow",
                "blue"
              ],
              correct: "blue",
              feedback_correct_en: "That's blue. Well done!",
              feedback_retry_en: "Let's look and listen again. Blue.",
              learner_action: "\u0130ki b\xFCy\xFCk renk kart\u0131ndan birine dokunur."
            },
            {
              id: "guided-yellow",
              stage: "guided_choice",
              seconds: 40,
              target: "yellow",
              teacher_en: "Can you find yellow?",
              support_tr: "Sar\u0131 olan\u0131 bulabilir misin?",
              options: [
                "yellow",
                "red"
              ],
              correct: "yellow",
              feedback_correct_en: "You found yellow!",
              feedback_retry_en: "Here is yellow. Let's try once more.",
              learner_action: "\u0130ki b\xFCy\xFCk renk kart\u0131ndan birine dokunur."
            },
            {
              id: "review",
              stage: "review",
              seconds: 45,
              review_targets: [
                "red",
                "blue",
                "yellow"
              ],
              teacher_en: "Listen. Find the color.",
              support_tr: "Dinle. Rengi bul.",
              options: [
                "red",
                "blue",
                "yellow"
              ],
              correct_varies_by_prompt: true,
              learner_action: "S\u0131rayla duydu\u011Fu rengi \xFC\xE7 kart aras\u0131ndan se\xE7er."
            },
            {
              id: "close",
              stage: "completion",
              seconds: 10,
              teacher_en: "Great looking and listening. See you soon!",
              support_tr: "Harika dinledin ve bakt\u0131n. Yak\u0131nda g\xF6r\xFC\u015F\xFCr\xFCz.",
              learner_action: "Oturumu tamamlar."
            }
          ],
          visual_direction: "\xDC\xE7 ayr\u0131, d\xFCz ve doygun renk kart\u0131; her kartta ayn\u0131 boyutta basit bir top sil\xFCeti. Renk d\u0131\u015F\u0131nda \u015Fekil, boyut, parlakl\u0131k ve yerle\u015Fim fark\u0131 yok. Do\u011Fru cevab\u0131 OGO'nun bak\u0131\u015F\u0131, konumu veya animasyonu g\xF6stermemeli.",
          audio_direction: "Neutral en-US adult voice; warm, calm, clear. Speak only the exact English teacher_en lines. No music or sound effects. Natural word pronunciation; do not spell the words.",
          media_status: "audio_and_illustrations_not_created"
        },
        {
          id: "colors-02",
          title: {
            en: "Green, Orange, Purple",
            tr: "Ye\u015Fil, Turuncu, Mor"
          },
          duration_seconds: 300,
          new_targets: [
            {
              id: "green",
              en: "green",
              tr: "ye\u015Fil",
              pronunciation: "/\u0261ri\u02D0n/"
            },
            {
              id: "orange",
              en: "orange",
              tr: "turuncu",
              pronunciation: "/\u02C8\u0254\u02D0r\u026And\u0292/"
            },
            {
              id: "purple",
              en: "purple",
              tr: "mor",
              pronunciation: "/\u02C8p\u025C\u02D0rp\u0259l/"
            }
          ],
          prerequisite_targets: [
            "red",
            "blue",
            "yellow"
          ],
          timeline: [
            {
              id: "welcome",
              stage: "greeting",
              seconds: 20,
              teacher_en: "Hello again! Let's discover more colors.",
              support_tr: "Tekrar merhaba! Yeni renkler ke\u015Ffedelim.",
              learner_action: "Dinler ve kartlara bakar."
            },
            {
              id: "model-green",
              stage: "model",
              seconds: 40,
              target: "green",
              teacher_en: "Look! Green. Green.",
              support_tr: "Bak! Ye\u015Fil.",
              learner_action: "Ye\u015Fil kart\u0131 inceler."
            },
            {
              id: "model-orange",
              stage: "model",
              seconds: 40,
              target: "orange",
              teacher_en: "Look! Orange. Orange.",
              support_tr: "Bak! Turuncu.",
              learner_action: "Turuncu kart\u0131 inceler."
            },
            {
              id: "model-purple",
              stage: "model",
              seconds: 40,
              target: "purple",
              teacher_en: "Look! Purple. Purple.",
              support_tr: "Bak! Mor.",
              learner_action: "Mor kart\u0131 inceler."
            },
            {
              id: "guided-green",
              stage: "guided_choice",
              seconds: 40,
              target: "green",
              teacher_en: "Find green.",
              support_tr: "Ye\u015Fil olan\u0131 bul.",
              options: [
                "green",
                "red"
              ],
              correct: "green",
              feedback_correct_en: "Yes, green!",
              feedback_retry_en: "Listen again. Green.",
              learner_action: "\u0130ki kart aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "guided-orange",
              stage: "guided_choice",
              seconds: 40,
              target: "orange",
              teacher_en: "Find orange.",
              support_tr: "Turuncu olan\u0131 bul.",
              options: [
                "blue",
                "orange"
              ],
              correct: "orange",
              feedback_correct_en: "You found orange!",
              feedback_retry_en: "Here is orange. Let's try again.",
              learner_action: "\u0130ki kart aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "guided-purple",
              stage: "guided_choice",
              seconds: 40,
              target: "purple",
              teacher_en: "Find purple.",
              support_tr: "Mor olan\u0131 bul.",
              options: [
                "purple",
                "yellow"
              ],
              correct: "purple",
              feedback_correct_en: "That's purple!",
              feedback_retry_en: "Let's listen once more. Purple.",
              learner_action: "\u0130ki kart aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "review",
              stage: "review",
              seconds: 30,
              review_targets: [
                "green",
                "orange",
                "purple"
              ],
              teacher_en: "Listen and find the color.",
              support_tr: "Dinle ve rengi bul.",
              options: [
                "green",
                "orange",
                "purple"
              ],
              correct_varies_by_prompt: true,
              learner_action: "\xDC\xE7 renkten duydu\u011Funu se\xE7er."
            },
            {
              id: "close",
              stage: "completion",
              seconds: 10,
              teacher_en: "Wonderful listening. Goodbye!",
              support_tr: "Harika dinledin. Ho\u015F\xE7a kal!",
              learner_action: "Oturumu tamamlar."
            }
          ],
          visual_direction: "Ayn\u0131 bi\xE7imde \xFC\xE7 renk kart\u0131. Ye\u015Fil, turuncu ve mor renkler ekranda birbirinden a\xE7\u0131k\xE7a ay\u0131rt edilebilir olmal\u0131; renk k\xF6rl\xFC\u011F\xFC eri\u015Filebilirli\u011Fi i\xE7in renk adlar\u0131 sesli verilmeli, metin okuma zorunlu olmamal\u0131.",
          audio_direction: "Neutral en-US adult voice; calm and clear. Exact English teacher lines only; no music or effects.",
          media_status: "audio_and_illustrations_not_created"
        },
        {
          id: "colors-03",
          title: {
            en: "Pink, Black, White",
            tr: "Pembe, Siyah, Beyaz"
          },
          duration_seconds: 300,
          new_targets: [
            {
              id: "pink",
              en: "pink",
              tr: "pembe",
              pronunciation: "/p\u026A\u014Bk/"
            },
            {
              id: "black",
              en: "black",
              tr: "siyah",
              pronunciation: "/bl\xE6k/"
            },
            {
              id: "white",
              en: "white",
              tr: "beyaz",
              pronunciation: "/wa\u026At/"
            }
          ],
          prerequisite_targets: [
            "red",
            "blue",
            "yellow",
            "green",
            "orange",
            "purple"
          ],
          timeline: [
            {
              id: "welcome",
              stage: "greeting",
              seconds: 20,
              teacher_en: "Hello! Let's learn three more colors.",
              support_tr: "Merhaba! \xDC\xE7 renk daha \xF6\u011Frenelim.",
              learner_action: "Dinler."
            },
            {
              id: "model-pink",
              stage: "model",
              seconds: 40,
              target: "pink",
              teacher_en: "Look! Pink. Pink.",
              support_tr: "Bak! Pembe.",
              learner_action: "Pembe kart\u0131 inceler."
            },
            {
              id: "model-black",
              stage: "model",
              seconds: 40,
              target: "black",
              teacher_en: "Look! Black. Black.",
              support_tr: "Bak! Siyah.",
              learner_action: "Siyah kart\u0131 inceler."
            },
            {
              id: "model-white",
              stage: "model",
              seconds: 40,
              target: "white",
              teacher_en: "Look! White. White.",
              support_tr: "Bak! Beyaz.",
              learner_action: "Beyaz kart\u0131 inceler."
            },
            {
              id: "guided-pink",
              stage: "guided_choice",
              seconds: 40,
              target: "pink",
              teacher_en: "Find pink.",
              support_tr: "Pembeyi bul.",
              options: [
                "pink",
                "green"
              ],
              correct: "pink",
              feedback_correct_en: "Yes! Pink.",
              feedback_retry_en: "Let's listen again. Pink.",
              learner_action: "\u0130ki kart aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "guided-black",
              stage: "guided_choice",
              seconds: 40,
              target: "black",
              teacher_en: "Find black.",
              support_tr: "Siyah\u0131 bul.",
              options: [
                "yellow",
                "black"
              ],
              correct: "black",
              feedback_correct_en: "You found black.",
              feedback_retry_en: "Look again. Black.",
              learner_action: "\u0130ki kart aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "guided-white",
              stage: "guided_choice",
              seconds: 40,
              target: "white",
              teacher_en: "Find white.",
              support_tr: "Beyaz\u0131 bul.",
              options: [
                "white",
                "orange"
              ],
              correct: "white",
              feedback_correct_en: "That's white!",
              feedback_retry_en: "Listen again. White.",
              learner_action: "\u0130ki kart aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "review",
              stage: "review",
              seconds: 30,
              review_targets: [
                "pink",
                "black",
                "white"
              ],
              teacher_en: "Listen and find the color.",
              support_tr: "Dinle ve rengi bul.",
              options: [
                "pink",
                "black",
                "white"
              ],
              correct_varies_by_prompt: true,
              learner_action: "\xDC\xE7 renkten duydu\u011Funu se\xE7er."
            },
            {
              id: "close",
              stage: "completion",
              seconds: 10,
              teacher_en: "You did it. See you next time!",
              support_tr: "Ba\u015Fard\u0131n. Bir dahaki sefere g\xF6r\xFC\u015F\xFCr\xFCz!",
              learner_action: "Oturumu tamamlar."
            }
          ],
          visual_direction: "Kartlar\u0131n boyut ve yerle\u015Fimi ayn\u0131. Beyaz kart\u0131n s\u0131n\u0131r\u0131 a\xE7\u0131k gri konturla g\xF6r\xFCn\xFCr olmal\u0131; siyah kart tam siyah, pembe kart yeterince doygun olmal\u0131. Kontrast ve renk ayr\u0131m\u0131 farkl\u0131 ekranlarda test edilmeli.",
          audio_direction: "Neutral en-US adult voice; calm and clear. Exact English teacher lines only; no music or effects.",
          media_status: "audio_and_illustrations_not_created"
        },
        {
          id: "colors-04",
          title: {
            en: "Color Discovery Review",
            tr: "Renkleri Ke\u015Ffetme Tekrar\u0131"
          },
          duration_seconds: 270,
          new_targets: [],
          prerequisite_targets: [
            "red",
            "blue",
            "yellow",
            "green",
            "orange",
            "purple",
            "pink",
            "black",
            "white"
          ],
          timeline: [
            {
              id: "welcome",
              stage: "greeting",
              seconds: 20,
              teacher_en: "Hello, color explorer!",
              support_tr: "Merhaba, renk k\xE2\u015Fifi!",
              learner_action: "Dinler."
            },
            {
              id: "review-primary",
              stage: "review",
              seconds: 70,
              review_targets: [
                "red",
                "blue",
                "yellow"
              ],
              teacher_en: "Listen. Find the color.",
              support_tr: "Dinle. Rengi bul.",
              options: [
                "red",
                "blue",
                "yellow"
              ],
              correct_varies_by_prompt: true,
              learner_action: "\xDC\xE7 renkten duydu\u011Funu se\xE7er."
            },
            {
              id: "review-more",
              stage: "review",
              seconds: 70,
              review_targets: [
                "green",
                "orange",
                "purple"
              ],
              teacher_en: "Listen. Find the color.",
              support_tr: "Dinle. Rengi bul.",
              options: [
                "green",
                "orange",
                "purple"
              ],
              correct_varies_by_prompt: true,
              learner_action: "\xDC\xE7 renkten duydu\u011Funu se\xE7er."
            },
            {
              id: "review-light-dark",
              stage: "review",
              seconds: 70,
              review_targets: [
                "pink",
                "black",
                "white"
              ],
              teacher_en: "Listen. Find the color.",
              support_tr: "Dinle. Rengi bul.",
              options: [
                "pink",
                "black",
                "white"
              ],
              correct_varies_by_prompt: true,
              learner_action: "\xDC\xE7 renkten duydu\u011Funu se\xE7er."
            },
            {
              id: "close",
              stage: "completion",
              seconds: 40,
              teacher_en: "You explored nine colors. Great work!",
              support_tr: "Dokuz rengi ke\u015Ffettin. Harika i\u015F \xE7\u0131kard\u0131n!",
              learner_action: "Oturumu tamamlar."
            }
          ],
          visual_direction: "\xDC\xE7l\xFC kart gruplar\u0131; her soru i\xE7in se\xE7enek s\u0131ras\u0131 de\u011Fi\u015Febilir ancak g\xF6rsel boyut ve belirginlik e\u015Fit tutulmal\u0131. Renk ad\u0131 yaz\u0131s\u0131 zorunlu de\u011Fil; sesli uyaran ve renk g\xF6rseli yeterli.",
          audio_direction: "Neutral en-US adult voice; calm and clear. Exact English teacher lines only; no music or effects.",
          media_status: "audio_and_illustrations_not_created"
        }
      ]
    }
  ],
  editorial_review_checklist: [
    "Native or qualified English-language editor reviews pronunciation, naturalness and age-appropriate wording.",
    "Early-childhood pedagogy specialist reviews 5\u20136 and 6\u20137 developmental suitability separately.",
    "Visual accessibility review checks contrast, color distinction and equal answer affordances.",
    "Recorded audio is checked for pronunciation, pacing, clipping, loudness and exact script match before status changes.",
    "Pilot with guardian-approved participants is required before claiming child-tested effectiveness."
  ],
  non_claims: [
    "This file is an editorial content draft, not a CEFR certification.",
    "No audio recording or illustration asset is included.",
    "The sessions are not integrated into the application runtime.",
    "No child pilot or specialist approval is claimed."
  ]
};

// docs/curriculum/pre-a1-animals-micro-sessions-v1.json
var pre_a1_animals_micro_sessions_v1_default = {
  schema_version: "1.0.0",
  content_id: "pre-a1-animals-micro-sessions-v1",
  title: {
    en: "Meet the Animals",
    tr: "Hayvanlarla Tan\u0131\u015Fal\u0131m"
  },
  target_age_band: "5-7",
  language: "English",
  support_language: "Turkish",
  cefr_design_label: "Pre-A1",
  status: "editorial_draft",
  release_status: "not_yet_integrated_or_child_tested",
  design_principles: {
    session_duration_minutes: {
      min: 4,
      max: 6
    },
    maximum_new_spoken_targets_per_session: 3,
    independent_reading_required: false,
    independent_writing_required: false,
    speaking_required: false,
    replay_learner_controlled: true,
    assessment: "formative_picture_choice",
    feedback: "warm_specific_non_punitive",
    no_countdown_or_lives: true
  },
  modules: [
    {
      id: "pre-a1-animals",
      title: {
        en: "Animals",
        tr: "Hayvanlar"
      },
      learning_outcomes: [
        {
          en: "Recognize and select the spoken names of familiar animals.",
          tr: "Tan\u0131d\u0131k hayvanlar\u0131n \u0130ngilizce adlar\u0131n\u0131 dinleyerek tan\u0131r ve se\xE7er."
        },
        {
          en: "Match a spoken animal word to a clear, age-appropriate picture.",
          tr: "Duydu\u011Fu hayvan kelimesini ya\u015Fa uygun, anla\u015F\u0131l\u0131r bir g\xF6rselle e\u015Fle\u015Ftirir."
        }
      ],
      sessions: [
        {
          id: "animals-01",
          title: {
            en: "Cat, Dog, Bird",
            tr: "Kedi, K\xF6pek, Ku\u015F"
          },
          duration_seconds: 300,
          new_targets: [
            {
              id: "cat",
              en: "cat",
              tr: "kedi",
              pronunciation: "/k\xE6t/"
            },
            {
              id: "dog",
              en: "dog",
              tr: "k\xF6pek",
              pronunciation: "/d\u0254\u02D0\u0261/"
            },
            {
              id: "bird",
              en: "bird",
              tr: "ku\u015F",
              pronunciation: "/b\u025C\u02D0rd/"
            }
          ],
          prerequisite_targets: [],
          timeline: [
            {
              id: "welcome",
              stage: "greeting",
              seconds: 20,
              teacher_en: "Hello, animal explorer! Let's meet some animals.",
              support_tr: "Merhaba hayvan k\xE2\u015Fifi! Haydi hayvanlarla tan\u0131\u015Fal\u0131m.",
              learner_action: "Dinler ve g\xF6rsellere bakar."
            },
            {
              id: "model-cat",
              stage: "model",
              seconds: 35,
              target: "cat",
              teacher_en: "Look! A cat. Cat.",
              support_tr: "Bak! Bir kedi. Kedi.",
              learner_action: "Kedi g\xF6rselini inceler; yan\u0131t vermesi istenmez."
            },
            {
              id: "model-dog",
              stage: "model",
              seconds: 35,
              target: "dog",
              teacher_en: "Look! A dog. Dog.",
              support_tr: "Bak! Bir k\xF6pek. K\xF6pek.",
              learner_action: "K\xF6pek g\xF6rselini inceler; yan\u0131t vermesi istenmez."
            },
            {
              id: "model-bird",
              stage: "model",
              seconds: 35,
              target: "bird",
              teacher_en: "Look! A bird. Bird.",
              support_tr: "Bak! Bir ku\u015F. Ku\u015F.",
              learner_action: "Ku\u015F g\xF6rselini inceler; yan\u0131t vermesi istenmez."
            },
            {
              id: "guided-cat",
              stage: "guided_choice",
              seconds: 40,
              target: "cat",
              teacher_en: "Can you find the cat?",
              support_tr: "Kediyi bulabilir misin?",
              options: [
                "cat",
                "dog"
              ],
              correct: "cat",
              feedback_correct_en: "Yes! You found the cat.",
              feedback_retry_en: "Let's listen again. Cat.",
              learner_action: "\u0130ki b\xFCy\xFCk hayvan g\xF6rselinden birine dokunur."
            },
            {
              id: "guided-dog",
              stage: "guided_choice",
              seconds: 40,
              target: "dog",
              teacher_en: "Can you find the dog?",
              support_tr: "K\xF6pe\u011Fi bulabilir misin?",
              options: [
                "bird",
                "dog"
              ],
              correct: "dog",
              feedback_correct_en: "That's the dog. Well done!",
              feedback_retry_en: "Look and listen again. Dog.",
              learner_action: "\u0130ki g\xF6rsel aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "guided-bird",
              stage: "guided_choice",
              seconds: 40,
              target: "bird",
              teacher_en: "Can you find the bird?",
              support_tr: "Ku\u015Fu bulabilir misin?",
              options: [
                "bird",
                "cat"
              ],
              correct: "bird",
              feedback_correct_en: "You found the bird!",
              feedback_retry_en: "Here is the bird. Let's try again.",
              learner_action: "\u0130ki g\xF6rsel aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "review",
              stage: "review",
              seconds: 45,
              review_targets: [
                "cat",
                "dog",
                "bird"
              ],
              teacher_en: "Listen. Find the animal.",
              support_tr: "Dinle. Hayvan\u0131 bul.",
              options: [
                "cat",
                "dog",
                "bird"
              ],
              correct_varies_by_prompt: true,
              learner_action: "S\u0131rayla duydu\u011Fu hayvan\u0131 \xFC\xE7 g\xF6rsel aras\u0131ndan se\xE7er."
            },
            {
              id: "close",
              stage: "completion",
              seconds: 10,
              teacher_en: "Wonderful animal spotting. See you soon!",
              support_tr: "Harika hayvanlar buldun. Yak\u0131nda g\xF6r\xFC\u015F\xFCr\xFCz!",
              learner_action: "Oturumu tamamlar."
            }
          ],
          visual_direction: "Kedi, k\xF6pek ve ku\u015F i\xE7in tek hayvanl\u0131, sade, s\u0131cak ve ger\xE7ek\xE7i-ill\xFCstratif g\xF6rseller. Hayvanlar sevimli ama anatomik olarak tan\u0131nabilir olmal\u0131. Her kart ayn\u0131 \xF6l\xE7\xFC ve arka plan\u0131 kullanmal\u0131; t\xFCr\xFC ay\u0131rt ettiren \xF6zellikler g\xF6r\xFCn\xFCr olmal\u0131.",
          audio_direction: "Neutral en-US adult voice; warm, calm and clear. Exact English teacher lines only. No animal sound effects, music or exaggerated character voices.",
          media_status: "audio_and_illustrations_not_created"
        },
        {
          id: "animals-02",
          title: {
            en: "Fish, Rabbit, Turtle",
            tr: "Bal\u0131k, Tav\u015Fan, Kaplumba\u011Fa"
          },
          duration_seconds: 300,
          new_targets: [
            {
              id: "fish",
              en: "fish",
              tr: "bal\u0131k",
              pronunciation: "/f\u026A\u0283/"
            },
            {
              id: "rabbit",
              en: "rabbit",
              tr: "tav\u015Fan",
              pronunciation: "/\u02C8r\xE6b\u026At/"
            },
            {
              id: "turtle",
              en: "turtle",
              tr: "kaplumba\u011Fa",
              pronunciation: "/\u02C8t\u025C\u02D0rt\u0259l/"
            }
          ],
          prerequisite_targets: [
            "cat",
            "dog",
            "bird"
          ],
          timeline: [
            {
              id: "welcome",
              stage: "greeting",
              seconds: 20,
              teacher_en: "Hello again! Let's meet three more animals.",
              support_tr: "Tekrar merhaba! \xDC\xE7 hayvanla daha tan\u0131\u015Fal\u0131m.",
              learner_action: "Dinler."
            },
            {
              id: "model-fish",
              stage: "model",
              seconds: 35,
              target: "fish",
              teacher_en: "Look! A fish. Fish.",
              support_tr: "Bak! Bir bal\u0131k. Bal\u0131k.",
              learner_action: "Bal\u0131k g\xF6rselini inceler."
            },
            {
              id: "model-rabbit",
              stage: "model",
              seconds: 35,
              target: "rabbit",
              teacher_en: "Look! A rabbit. Rabbit.",
              support_tr: "Bak! Bir tav\u015Fan. Tav\u015Fan.",
              learner_action: "Tav\u015Fan g\xF6rselini inceler."
            },
            {
              id: "model-turtle",
              stage: "model",
              seconds: 35,
              target: "turtle",
              teacher_en: "Look! A turtle. Turtle.",
              support_tr: "Bak! Bir kaplumba\u011Fa. Kaplumba\u011Fa.",
              learner_action: "Kaplumba\u011Fa g\xF6rselini inceler."
            },
            {
              id: "guided-fish",
              stage: "guided_choice",
              seconds: 40,
              target: "fish",
              teacher_en: "Find the fish.",
              support_tr: "Bal\u0131\u011F\u0131 bul.",
              options: [
                "fish",
                "rabbit"
              ],
              correct: "fish",
              feedback_correct_en: "Yes, a fish!",
              feedback_retry_en: "Let's listen again. Fish.",
              learner_action: "\u0130ki g\xF6rsel aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "guided-rabbit",
              stage: "guided_choice",
              seconds: 40,
              target: "rabbit",
              teacher_en: "Find the rabbit.",
              support_tr: "Tav\u015Fan\u0131 bul.",
              options: [
                "turtle",
                "rabbit"
              ],
              correct: "rabbit",
              feedback_correct_en: "You found the rabbit!",
              feedback_retry_en: "Look again. Rabbit.",
              learner_action: "\u0130ki g\xF6rsel aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "guided-turtle",
              stage: "guided_choice",
              seconds: 40,
              target: "turtle",
              teacher_en: "Find the turtle.",
              support_tr: "Kaplumba\u011Fay\u0131 bul.",
              options: [
                "turtle",
                "fish"
              ],
              correct: "turtle",
              feedback_correct_en: "That's a turtle!",
              feedback_retry_en: "Let's listen once more. Turtle.",
              learner_action: "\u0130ki g\xF6rsel aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "review",
              stage: "review",
              seconds: 45,
              review_targets: [
                "fish",
                "rabbit",
                "turtle"
              ],
              teacher_en: "Listen. Find the animal.",
              support_tr: "Dinle. Hayvan\u0131 bul.",
              options: [
                "fish",
                "rabbit",
                "turtle"
              ],
              correct_varies_by_prompt: true,
              learner_action: "Duydu\u011Fu hayvan\u0131 \xFC\xE7 g\xF6rsel aras\u0131ndan se\xE7er."
            },
            {
              id: "close",
              stage: "completion",
              seconds: 10,
              teacher_en: "Great listening, animal explorer!",
              support_tr: "Harika dinledin, hayvan k\xE2\u015Fifi!",
              learner_action: "Oturumu tamamlar."
            }
          ],
          visual_direction: "Bal\u0131k, tav\u015Fan ve kaplumba\u011Fa g\xF6rselleri tek hayvanl\u0131 ve sade olmal\u0131. Bal\u0131k i\xE7in su ortam\u0131 ikincil ve dikkat da\u011F\u0131tmayacak \u015Fekilde; tav\u015Fanda uzun kulaklar; kaplumba\u011Fada kabuk net g\xF6r\xFCnmeli. Kartlar\u0131n \xF6l\xE7\xFCleri e\u015Fit olmal\u0131.",
          audio_direction: "Neutral en-US adult voice; calm and clear. Exact English teacher lines only; no animal sound effects or music.",
          media_status: "audio_and_illustrations_not_created"
        },
        {
          id: "animals-03",
          title: {
            en: "Lion, Elephant, Giraffe",
            tr: "Aslan, Fil, Z\xFCrafa"
          },
          duration_seconds: 300,
          new_targets: [
            {
              id: "lion",
              en: "lion",
              tr: "aslan",
              pronunciation: "/\u02C8la\u026A\u0259n/"
            },
            {
              id: "elephant",
              en: "elephant",
              tr: "fil",
              pronunciation: "/\u02C8el\u026Af\u0259nt/"
            },
            {
              id: "giraffe",
              en: "giraffe",
              tr: "z\xFCrafa",
              pronunciation: "/d\u0292\u0259\u02C8r\xE6f/"
            }
          ],
          prerequisite_targets: [
            "cat",
            "dog",
            "bird",
            "fish",
            "rabbit",
            "turtle"
          ],
          timeline: [
            {
              id: "welcome",
              stage: "greeting",
              seconds: 20,
              teacher_en: "Welcome back! Let's meet three big animals.",
              support_tr: "Tekrar ho\u015F geldin! \xDC\xE7 b\xFCy\xFCk hayvanla tan\u0131\u015Fal\u0131m.",
              learner_action: "Dinler."
            },
            {
              id: "model-lion",
              stage: "model",
              seconds: 35,
              target: "lion",
              teacher_en: "Look! A lion. Lion.",
              support_tr: "Bak! Bir aslan. Aslan.",
              learner_action: "Aslan g\xF6rselini inceler."
            },
            {
              id: "model-elephant",
              stage: "model",
              seconds: 35,
              target: "elephant",
              teacher_en: "Look! An elephant. Elephant.",
              support_tr: "Bak! Bir fil. Fil.",
              learner_action: "Fil g\xF6rselini inceler."
            },
            {
              id: "model-giraffe",
              stage: "model",
              seconds: 35,
              target: "giraffe",
              teacher_en: "Look! A giraffe. Giraffe.",
              support_tr: "Bak! Bir z\xFCrafa. Z\xFCrafa.",
              learner_action: "Z\xFCrafa g\xF6rselini inceler."
            },
            {
              id: "guided-lion",
              stage: "guided_choice",
              seconds: 40,
              target: "lion",
              teacher_en: "Can you find the lion?",
              support_tr: "Aslan\u0131 bulabilir misin?",
              options: [
                "lion",
                "giraffe"
              ],
              correct: "lion",
              feedback_correct_en: "Yes! That's a lion.",
              feedback_retry_en: "Let's listen again. Lion.",
              learner_action: "\u0130ki g\xF6rsel aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "guided-elephant",
              stage: "guided_choice",
              seconds: 40,
              target: "elephant",
              teacher_en: "Can you find the elephant?",
              support_tr: "Fili bulabilir misin?",
              options: [
                "elephant",
                "lion"
              ],
              correct: "elephant",
              feedback_correct_en: "You found the elephant!",
              feedback_retry_en: "Look and listen again. Elephant.",
              learner_action: "\u0130ki g\xF6rsel aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "guided-giraffe",
              stage: "guided_choice",
              seconds: 40,
              target: "giraffe",
              teacher_en: "Can you find the giraffe?",
              support_tr: "Z\xFCrafay\u0131 bulabilir misin?",
              options: [
                "giraffe",
                "elephant"
              ],
              correct: "giraffe",
              feedback_correct_en: "That's a giraffe. Well done!",
              feedback_retry_en: "Here is the giraffe. Let's try again.",
              learner_action: "\u0130ki g\xF6rsel aras\u0131ndan se\xE7im yapar."
            },
            {
              id: "review",
              stage: "review",
              seconds: 45,
              review_targets: [
                "lion",
                "elephant",
                "giraffe"
              ],
              teacher_en: "Listen. Find the animal.",
              support_tr: "Dinle. Hayvan\u0131 bul.",
              options: [
                "lion",
                "elephant",
                "giraffe"
              ],
              correct_varies_by_prompt: true,
              learner_action: "Duydu\u011Fu hayvan\u0131 \xFC\xE7 g\xF6rsel aras\u0131ndan se\xE7er."
            },
            {
              id: "close",
              stage: "completion",
              seconds: 10,
              teacher_en: "You met three amazing animals. Goodbye!",
              support_tr: "\xDC\xE7 harika hayvanla tan\u0131\u015Ft\u0131n. Ho\u015F\xE7a kal!",
              learner_action: "Oturumu tamamlar."
            }
          ],
          visual_direction: "Aslan, fil ve z\xFCrafa i\xE7in \xE7ocuk dostu ama t\xFCr \xF6zellikleri do\u011Fru, sakin pozlu g\xF6rseller. Korkutucu di\u015F, sald\u0131r\u0131, avlanma veya tehdit sahnesi kullan\u0131lmamal\u0131. Fil hortumu ve z\xFCrafan\u0131n uzun boynu net g\xF6r\xFCnmeli.",
          audio_direction: "Neutral en-US adult voice; warm, calm and clear. Exact English teacher lines only; no roaring or other animal sound effects.",
          media_status: "audio_and_illustrations_not_created"
        },
        {
          id: "animals-04",
          title: {
            en: "Animal Discovery Review",
            tr: "Hayvanlar\u0131 Ke\u015Ffetme Tekrar\u0131"
          },
          duration_seconds: 270,
          new_targets: [],
          prerequisite_targets: [
            "cat",
            "dog",
            "bird",
            "fish",
            "rabbit",
            "turtle",
            "lion",
            "elephant",
            "giraffe"
          ],
          timeline: [
            {
              id: "welcome",
              stage: "greeting",
              seconds: 20,
              teacher_en: "Hello, animal explorer!",
              support_tr: "Merhaba, hayvan k\xE2\u015Fifi!",
              learner_action: "Dinler."
            },
            {
              id: "review-pets",
              stage: "review",
              seconds: 70,
              review_targets: [
                "cat",
                "dog",
                "bird"
              ],
              teacher_en: "Listen. Find the animal.",
              support_tr: "Dinle. Hayvan\u0131 bul.",
              options: [
                "cat",
                "dog",
                "bird"
              ],
              correct_varies_by_prompt: true,
              learner_action: "\u0130lk \xFC\xE7 hayvandan duydu\u011Funu se\xE7er."
            },
            {
              id: "review-small",
              stage: "review",
              seconds: 70,
              review_targets: [
                "fish",
                "rabbit",
                "turtle"
              ],
              teacher_en: "Listen. Find the animal.",
              support_tr: "Dinle. Hayvan\u0131 bul.",
              options: [
                "fish",
                "rabbit",
                "turtle"
              ],
              correct_varies_by_prompt: true,
              learner_action: "\u0130kinci \xFC\xE7 hayvandan duydu\u011Funu se\xE7er."
            },
            {
              id: "review-big",
              stage: "review",
              seconds: 70,
              review_targets: [
                "lion",
                "elephant",
                "giraffe"
              ],
              teacher_en: "Listen. Find the animal.",
              support_tr: "Dinle. Hayvan\u0131 bul.",
              options: [
                "lion",
                "elephant",
                "giraffe"
              ],
              correct_varies_by_prompt: true,
              learner_action: "Son \xFC\xE7 hayvandan duydu\u011Funu se\xE7er."
            },
            {
              id: "close",
              stage: "completion",
              seconds: 40,
              teacher_en: "You explored nine animals. Great work!",
              support_tr: "Dokuz hayvan\u0131 ke\u015Ffettin. Harika i\u015F \xE7\u0131kard\u0131n!",
              learner_action: "Oturumu tamamlar."
            }
          ],
          visual_direction: "Her tekrar b\xF6l\xFCm\xFCnde \xFC\xE7 e\u015Fit boyutlu hayvan kart\u0131. Soru i\xE7inde se\xE7enek s\u0131ras\u0131 de\u011Fi\u015Febilir. Kartlarda yaz\u0131l\u0131 kelime zorunlu de\u011Fil; ses ve g\xF6rsel e\u015Fle\u015Ftirmesi yeterli.",
          audio_direction: "Neutral en-US adult voice; calm and clear. Exact English teacher lines only; no music or effects.",
          media_status: "audio_and_illustrations_not_created"
        }
      ]
    }
  ],
  editorial_review_checklist: [
    "Qualified English-language editor reviews pronunciation, articles (a/an), naturalness and child-friendly wording.",
    "Early-childhood pedagogy specialist reviews 5\u20136 and 6\u20137 developmental suitability separately.",
    "Visual review checks species recognizability, cultural neutrality, equal answer affordances and non-frightening presentation.",
    "Recorded audio is checked for pronunciation, pacing, clipping, loudness and exact script match before status changes.",
    "Pilot with guardian-approved participants is required before claiming child-tested effectiveness."
  ],
  non_claims: [
    "This file is an editorial content draft, not a CEFR certification.",
    "No audio recording or illustration asset is included.",
    "The sessions are not integrated into the application runtime.",
    "No child pilot or specialist approval is claimed."
  ]
};

// src/data/preA1KidsAdapter.ts
var titleTranslations = {
  "actions-01": "Hareket Edelim",
  "actions-02": "G\xFCnl\xFCk Eylemler",
  "actions-03": "Ne Yap\u0131yorlar?",
  "actions-04": "Eylemleri Tekrar Edelim",
  "body-01": "Y\xFCz \u2013 1. B\xF6l\xFCm",
  "body-02": "Y\xFCz \u2013 2. B\xF6l\xFCm",
  "body-03": "Kollar ve Bacaklar",
  "body-04": "V\xFCcudumuzu Tekrar Edelim",
  "family-01": "Ailedeki Ki\u015Filer",
  "family-02": "Karde\u015Fler ve Bebekler",
  "family-03": "Dedeler ve Arkada\u015Flar",
  "family-04": "Aile ve Arkada\u015Flar\u0131 Tekrar Edelim",
  "numbers-01": "1, 2 ve 3",
  "numbers-02": "4, 5 ve 6",
  "numbers-03": "7, 8, 9 ve 10",
  "numbers-04": "1\u201310 Tekrar",
  "shapes-01": "\u0130lk \u015Eekiller",
  "shapes-02": "Yeni \u015Eekiller",
  "shapes-03": "\xC7evremizdeki \u015Eekiller",
  "shapes-04": "\u015Eekilleri Tekrar Edelim",
  "food-01": "Meyveler",
  "food-02": "G\xFCnl\xFCk Yiyecek ve \u0130\xE7ecekler",
  "food-03": "Di\u011Fer Yiyecek ve \u0130\xE7ecekler",
  "food-04": "Yiyecek ve \u0130\xE7ecekleri Tekrar Edelim",
  "clothes-01": "G\xFCnl\xFCk Giysiler",
  "clothes-02": "Ayakkab\u0131lar ve Aksesuarlar",
  "clothes-03": "Farkl\u0131 Havalara Uygun Giysiler",
  "clothes-04": "Giysileri Tekrar Edelim",
  "toys-01": "Oynayabilece\u011Fimiz \u015Eeyler",
  "toys-02": "Oyuncak Ta\u015F\u0131tlar",
  "toys-03": "Oyun Zaman\u0131 Kelimeleri",
  "toys-04": "Oyuncaklar\u0131 Tekrar Edelim"
};
function bilingual(value, fallback = "") {
  if (typeof value === "string") return { en: value, tr: fallback || value };
  return { en: value?.en || fallback, tr: value?.tr || fallback || value?.en || "" };
}
function targetText(value) {
  if (typeof value === "string") return value;
  return value?.en || value?.id || "";
}
function targetTranslation(value) {
  if (typeof value === "string") return value;
  return value?.tr || value?.en || value?.id || "";
}
function vocabId(value) {
  return `v_kids_${value.trim().toLocaleLowerCase("en-US").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
}
function sessionList(draft) {
  if (Array.isArray(draft.sessions)) return draft.sessions;
  return (draft.modules || []).flatMap((module) => module.sessions || []);
}
function phaseList(session) {
  return session.phases || session.timeline || [];
}
function makeExercise(contentId, sessionId, phaseId, target, options, answer, promptEn, promptTr, explanationEn, explanationTr) {
  return {
    id: `ex_kids_${contentId}_${sessionId}_${phaseId}`,
    type: "listening",
    promptEn,
    promptTr,
    displayText: target,
    audioText: target,
    options,
    answerKey: answer,
    explanationEn,
    explanationTr,
    difficulty: 1
  };
}
function buildDraftUnit(draft, unitNumber) {
  const sessions = sessionList(draft);
  const contentId = draft.content_id;
  const title = bilingual(draft.title);
  const unitTitleTr = {
    "pre-a1-actions-micro-sessions-v1": "Eylemler",
    "pre-a1-body-parts-micro-sessions-v1": "V\xFCcudum",
    "pre-a1-family-micro-sessions-v1": "Aile ve Arkada\u015Flar",
    "pre-a1-numbers-micro-sessions-v1": "1\u201310 Say\u0131lar\u0131",
    "pre-a1-shapes-micro-sessions-v1": "\u015Eekiller",
    "pre-a1-food-drinks-micro-sessions-v1": "Yiyecek ve \u0130\xE7ecekler",
    "pre-a1-clothes-micro-sessions-v1": "Giysiler",
    "pre-a1-toys-micro-sessions-v1": "Oyuncaklar",
    "pre-a1-colors-micro-sessions-v1": "Renkler",
    "pre-a1-animals-micro-sessions-v1": "Hayvanlar"
  };
  const allTargets = sessions.filter((session) => (session.new_targets || []).length > 0).flatMap((session) => (session.new_targets || []).map(targetText)).filter(Boolean);
  const uniqueTargets = [...new Set(allTargets)];
  const lessons = sessions.map((session, index) => {
    const sessionTitle = bilingual(session.title);
    const sessionTitleTr = typeof session.title === "string" ? titleTranslations[session.id] || session.title : session.title.tr || session.title.en || "";
    const phases = phaseList(session);
    const guided = phases.filter((phase) => ["guided_choice", "guided-choice"].includes(phase.type || phase.stage || ""));
    let exercises = guided.map((phase, phaseIndex) => {
      const target = targetText(phase.target);
      const options = phase.choices || phase.options || [];
      const answer = phase.correct || target;
      return makeExercise(
        contentId,
        session.id,
        phase.id || String(phaseIndex + 1),
        target || answer,
        options,
        answer,
        phase.teacher_en || `Listen and choose: ${target}`,
        phase.support_tr || "Dinle ve do\u011Fru kelimeyi se\xE7.",
        phase.feedback || phase.feedback_correct_en || "Great work. Listen once more.",
        phase.support_tr || "Harika! Bir kez daha dinleyelim."
      );
    });
    if (guided.length === 0) {
      const reviewTargets = session.review_targets?.map(targetText).filter(Boolean) || uniqueTargets;
      exercises = reviewTargets.map((target, reviewIndex) => {
        const targetIndex = uniqueTargets.indexOf(target);
        const distractor = uniqueTargets[(Math.max(0, targetIndex) + 1) % uniqueTargets.length] || target;
        return makeExercise(
          contentId,
          session.id,
          `review-${reviewIndex + 1}`,
          target,
          [target, distractor],
          target,
          `Listen and choose: ${target}`,
          "Dinle ve do\u011Fru kelimeyi se\xE7.",
          `The word is ${target}. Listen again.`,
          `Do\u011Fru kelime: ${target}. Bir kez daha dinle.`
        );
      });
    }
    const lessonId = `l_kids_${session.id}`;
    return {
      id: lessonId,
      unitId: `u_kids_${contentId}`,
      lessonNumber: index + 1,
      titleEn: sessionTitle.en,
      titleTr: sessionTitleTr,
      lessonType: "listening",
      objectiveEn: `Recognize and understand key words in ${title.en}.`,
      objectiveTr: `${title.tr} konusundaki temel \u0130ngilizce kelimeleri dinleyerek tan\u0131.`,
      xpReward: 15,
      estimatedMinutes: Math.max(3, Math.round((session.duration_seconds || 240) / 60)),
      introSummaryEn: `Listen, learn and choose the words in ${sessionTitle.en}.`,
      introSummaryTr: `${sessionTitleTr} konusunu dinle, \xF6\u011Fren ve do\u011Fru kelimeleri se\xE7.`,
      exercises
    };
  });
  return {
    id: `u_kids_${contentId}`,
    cefr: "Pre-A1",
    unitNumber,
    titleEn: title.en,
    titleTr: typeof draft.title === "string" ? unitTitleTr[contentId] || draft.title : draft.title.tr || draft.title.en || "",
    objectiveEn: `Recognize and understand familiar words about ${title.en.toLowerCase()}.`,
    objectiveTr: `${unitTitleTr[contentId] || title.tr} konusundaki temel \u0130ngilizce kelimeleri tan\u0131.`,
    status: "preview",
    grammar: {
      id: `g_kids_${contentId}`,
      titleEn: "Listen and choose",
      titleTr: "Dinle ve se\xE7",
      summaryEn: "Listen to the word, then choose the matching answer.",
      summaryTr: "Kelimeyi dinle ve do\u011Fru se\xE7ene\u011Fi i\u015Faretle.",
      examples: [{ en: "Listen. Choose.", tr: "Dinle. Se\xE7." }]
    },
    vocabIds: uniqueTargets.map(vocabId),
    lessons
  };
}
var drafts = [
  pre_a1_colors_micro_sessions_v1_default,
  pre_a1_animals_micro_sessions_v1_default,
  pre_a1_numbers_micro_sessions_v1_default,
  pre_a1_shapes_micro_sessions_v1_default,
  pre_a1_body_parts_micro_sessions_v1_default,
  pre_a1_family_micro_sessions_v1_default,
  pre_a1_food_drinks_micro_sessions_v1_default,
  pre_a1_clothes_micro_sessions_v1_default,
  pre_a1_toys_micro_sessions_v1_default,
  pre_a1_actions_micro_sessions_v1_default
];
var PRE_A1_KIDS_UNITS = drafts.map(
  (draft, index) => buildDraftUnit(draft, index + 2)
);
var preA1VocabById = /* @__PURE__ */ new Map();
for (const draft of drafts) {
  const unitId = `u_kids_${draft.content_id}`;
  for (const session of sessionList(draft)) {
    for (const target of session.new_targets || []) {
      const term = targetText(target).trim();
      if (!term) continue;
      const id = vocabId(term);
      if (preA1VocabById.has(id)) continue;
      preA1VocabById.set(id, {
        id,
        unitId,
        cefr: "Pre-A1",
        term,
        translationTr: targetTranslation(target),
        phonetic: typeof target === "string" ? "" : target.pronunciation || "",
        partOfSpeech: "word",
        exampleEn: term,
        exampleTr: targetTranslation(target),
        icon: "Book",
        difficulty: 1
      });
    }
  }
}
var PRE_A1_KIDS_VOCAB = [...preA1VocabById.values()];

// src/data/curriculum.ts
var VOCABULARY_BANK = [
  ...PRE_A1_KIDS_VOCAB,
  // Pre-A1
  { id: "v_hello", unitId: "u_pre_1", cefr: "Pre-A1", term: "Hello", translationTr: "Merhaba", phonetic: "/h\u0259\u02C8lo\u028A/", partOfSpeech: "interjection", exampleEn: "Hello! I am Ali.", exampleTr: "Merhaba! Ben Ali.", icon: "Wave", difficulty: 1 },
  { id: "v_book", unitId: "u_pre_1", cefr: "Pre-A1", term: "Book", translationTr: "Kitap", phonetic: "/b\u028Ak/", partOfSpeech: "noun", exampleEn: "This is my English book.", exampleTr: "Bu benim \u0130ngilizce kitab\u0131m.", icon: "Book", difficulty: 1 },
  { id: "v_water", unitId: "u_pre_1", cefr: "Pre-A1", term: "Water", translationTr: "Su", phonetic: "/\u02C8w\u0254\u02D0t\u0259r/", partOfSpeech: "noun", exampleEn: "I drink water every morning.", exampleTr: "Her sabah su i\xE7erim.", icon: "Droplets", difficulty: 1 },
  { id: "v_apple", unitId: "u_a1_7", cefr: "A1", term: "Apple", translationTr: "Elma", phonetic: "/\u02C8\xE6p\u0259l/", partOfSpeech: "noun", exampleEn: "This is an apple.", exampleTr: "Bu bir elma.", icon: "Apple", difficulty: 1 },
  // A1 Unit 1: Alphabet and Sounds
  { id: "v_letter", unitId: "u_a1_1", cefr: "A1", term: "Letter", translationTr: "Harf", phonetic: "/\u02C8let\u0259r/", partOfSpeech: "noun", exampleEn: "A is the first letter.", exampleTr: "A ilk harftir.", icon: "Type", difficulty: 1 },
  { id: "v_sound", unitId: "u_a1_1", cefr: "A1", term: "Sound", translationTr: "Ses", phonetic: "/sa\u028And/", partOfSpeech: "noun", exampleEn: "Listen to the short vowel sound.", exampleTr: "K\u0131sa \xFCnl\xFC sesini dinle.", icon: "Volume2", difficulty: 1 },
  { id: "v_spell", unitId: "u_a1_1", cefr: "A1", term: "Spell", translationTr: "Hecelemek / Kodlamak", phonetic: "/spel/", partOfSpeech: "verb", exampleEn: "How do you spell your name?", exampleTr: "Ad\u0131n\u0131 nas\u0131l kodlars\u0131n?", icon: "SpellCheck", difficulty: 1 },
  // A1 Unit 2: Greetings
  { id: "v_morning", unitId: "u_a1_2", cefr: "A1", term: "Good morning", translationTr: "G\xFCnayd\u0131n", phonetic: "/\u0261\u028Ad \u02C8m\u0254\u02D0rn\u026A\u014B/", partOfSpeech: "phrase", exampleEn: "Good morning, teacher!", exampleTr: "G\xFCnayd\u0131n \xF6\u011Fretmenim!", icon: "Sun", difficulty: 1 },
  { id: "v_goodbye", unitId: "u_a1_2", cefr: "A1", term: "Goodbye", translationTr: "Ho\u015F\xE7a kal", phonetic: "/\u02CC\u0261\u028Ad\u02C8ba\u026A/", partOfSpeech: "interjection", exampleEn: "Goodbye, see you tomorrow.", exampleTr: "Ho\u015F\xE7a kal, yar\u0131n g\xF6r\xFC\u015F\xFCr\xFCz.", icon: "LogOut", difficulty: 1 },
  { id: "v_please", unitId: "u_a1_2", cefr: "A1", term: "Please", translationTr: "L\xFCtfen", phonetic: "/pli\u02D0z/", partOfSpeech: "adverb", exampleEn: "Sit down, please.", exampleTr: "L\xFCtfen oturun.", icon: "HeartHandshake", difficulty: 1 },
  { id: "v_thanks", unitId: "u_a1_2", cefr: "A1", term: "Thank you", translationTr: "Te\u015Fekk\xFCr ederim", phonetic: "/\u03B8\xE6\u014Bk ju\u02D0/", partOfSpeech: "phrase", exampleEn: "Thank you for your help.", exampleTr: "Yard\u0131m\u0131n i\xE7in te\u015Fekk\xFCr ederim.", icon: "Sparkles", difficulty: 1 },
  // A1 Unit 3: Introducing Yourself
  { id: "v_name", unitId: "u_a1_3", cefr: "A1", term: "Name", translationTr: "\u0130sim", phonetic: "/ne\u026Am/", partOfSpeech: "noun", exampleEn: "My name is Deniz.", exampleTr: "Benim ad\u0131m Deniz.", icon: "User", difficulty: 1 },
  { id: "v_country", unitId: "u_a1_3", cefr: "A1", term: "Country", translationTr: "\xDClke", phonetic: "/\u02C8k\u028Cntri/", partOfSpeech: "noun", exampleEn: "Which country are you from?", exampleTr: "Hangi \xFClkedensin?", icon: "Globe", difficulty: 1 },
  { id: "v_student", unitId: "u_a1_3", cefr: "A1", term: "Student", translationTr: "\xD6\u011Frenci", phonetic: "/\u02C8stu\u02D0d\u0259nt/", partOfSpeech: "noun", exampleEn: "She is a university student.", exampleTr: "O bir \xFCniversite \xF6\u011Frencisi.", icon: "GraduationCap", difficulty: 1 },
  // A1 Unit 4: Numbers and Time
  { id: "v_oclock", unitId: "u_a1_4", cefr: "A1", term: "O'clock", translationTr: "Saat tam ...", phonetic: "/\u0259\u02C8kl\u0252k/", partOfSpeech: "adverb", exampleEn: "It is eight o'clock.", exampleTr: "Saat sekiz.", icon: "Clock", difficulty: 1 },
  { id: "v_today", unitId: "u_a1_4", cefr: "A1", term: "Today", translationTr: "Bug\xFCn", phonetic: "/t\u0259\u02C8de\u026A/", partOfSpeech: "noun", exampleEn: "Today is Monday.", exampleTr: "Bug\xFCn Pazartesi.", icon: "Calendar", difficulty: 1 },
  { id: "v_minute", unitId: "u_a1_4", cefr: "A1", term: "Minute", translationTr: "Dakika", phonetic: "/\u02C8m\u026An\u026At/", partOfSpeech: "noun", exampleEn: "Please wait five minutes.", exampleTr: "L\xFCtfen be\u015F dakika bekle.", icon: "Timer", difficulty: 2 },
  // A1 Unit 5: Family
  { id: "v_mother", unitId: "u_a1_5", cefr: "A1", term: "Mother", translationTr: "Anne", phonetic: "/\u02C8m\u028C\xF0\u0259r/", partOfSpeech: "noun", exampleEn: "My mother likes tea.", exampleTr: "Annem \xE7ay sever.", icon: "Users", difficulty: 1 },
  { id: "v_brother", unitId: "u_a1_5", cefr: "A1", term: "Brother", translationTr: "Erkek karde\u015F", phonetic: "/\u02C8br\u028C\xF0\u0259r/", partOfSpeech: "noun", exampleEn: "I have one older brother.", exampleTr: "Bir a\u011Fabeyim var.", icon: "UserPlus", difficulty: 1 },
  { id: "v_family", unitId: "u_a1_5", cefr: "A1", term: "Family", translationTr: "Aile", phonetic: "/\u02C8f\xE6m\u0259li/", partOfSpeech: "noun", exampleEn: "We live near our family.", exampleTr: "Ailemize yak\u0131n ya\u015F\u0131yoruz.", icon: "Home", difficulty: 1 },
  // A1 Unit 6: Daily Routine
  { id: "v_wakeup", unitId: "u_a1_6", cefr: "A1", term: "Wake up", translationTr: "Uyanmak", phonetic: "/we\u026Ak \u028Cp/", partOfSpeech: "phrasal verb", exampleEn: "I wake up at seven.", exampleTr: "Saat yedide uyan\u0131r\u0131m.", icon: "AlarmClock", difficulty: 1 },
  { id: "v_breakfast", unitId: "u_a1_6", cefr: "A1", term: "Breakfast", translationTr: "Kahvalt\u0131", phonetic: "/\u02C8brekf\u0259st/", partOfSpeech: "noun", exampleEn: "I eat eggs for breakfast.", exampleTr: "Kahvalt\u0131da yumurta yerim.", icon: "Coffee", difficulty: 1 },
  { id: "v_study", unitId: "u_a1_6", cefr: "A1", term: "Study", translationTr: "Ders \xE7al\u0131\u015Fmak", phonetic: "/\u02C8st\u028Cdi/", partOfSpeech: "verb", exampleEn: "I study English every evening.", exampleTr: "Her ak\u015Fam \u0130ngilizce \xE7al\u0131\u015F\u0131r\u0131m.", icon: "BookOpen", difficulty: 1 },
  // A1 Unit 7: Food and Drinks
  { id: "v_bread", unitId: "u_a1_7", cefr: "A1", term: "Bread", translationTr: "Ekmek", phonetic: "/bred/", partOfSpeech: "noun", exampleEn: "Fresh bread is on the table.", exampleTr: "Taze ekmek masan\u0131n \xFCst\xFCnde.", icon: "Utensils", difficulty: 1 },
  { id: "v_tea", unitId: "u_a1_7", cefr: "A1", term: "Tea", translationTr: "\xC7ay", phonetic: "/ti\u02D0/", partOfSpeech: "noun", exampleEn: "Would you like some tea?", exampleTr: "Biraz \xE7ay ister misin?", icon: "Coffee", difficulty: 1 },
  // A1 Unit 8: Home and Objects
  { id: "v_kitchen", unitId: "u_a1_8", cefr: "A1", term: "Kitchen", translationTr: "Mutfak", phonetic: "/\u02C8k\u026At\u0283\u0259n/", partOfSpeech: "noun", exampleEn: "The cups are in the kitchen.", exampleTr: "Fincanlar mutfakta.", icon: "Home", difficulty: 2 },
  { id: "v_chair", unitId: "u_a1_8", cefr: "A1", term: "Chair", translationTr: "Sandalye", phonetic: "/t\u0283er/", partOfSpeech: "noun", exampleEn: "There is a chair by the desk.", exampleTr: "Masan\u0131n yan\u0131nda bir sandalye var.", icon: "Armchair", difficulty: 1 },
  // A1 Unit 9: Places
  { id: "v_library", unitId: "u_a1_9", cefr: "A1", term: "Library", translationTr: "K\xFCt\xFCphane", phonetic: "/\u02C8la\u026Abreri/", partOfSpeech: "noun", exampleEn: "I read quietly in the library.", exampleTr: "K\xFCt\xFCphanede sessizce okurum.", icon: "Building2", difficulty: 2 },
  { id: "v_station", unitId: "u_a1_9", cefr: "A1", term: "Station", translationTr: "\u0130stasyon", phonetic: "/\u02C8ste\u026A\u0283\u0259n/", partOfSpeech: "noun", exampleEn: "The train station is near the park.", exampleTr: "Tren istasyonu park\u0131n yan\u0131nda.", icon: "Train", difficulty: 2 },
  // A1 Unit 10: Shopping
  { id: "v_price", unitId: "u_a1_10", cefr: "A1", term: "Price", translationTr: "Fiyat", phonetic: "/pra\u026As/", partOfSpeech: "noun", exampleEn: "What is the price of this shirt?", exampleTr: "Bu g\xF6mle\u011Fin fiyat\u0131 nedir?", icon: "Tag", difficulty: 2 },
  { id: "v_card", unitId: "u_a1_10", cefr: "A1", term: "Credit card", translationTr: "Kredi kart\u0131", phonetic: "/\u02C8kred\u026At k\u0251\u02D0rd/", partOfSpeech: "noun", exampleEn: "Can I pay by credit card?", exampleTr: "Kredi kart\u0131yla \xF6deyebilir miyim?", icon: "CreditCard", difficulty: 2 },
  // A1 Unit 11: Directions
  { id: "v_straight", unitId: "u_a1_11", cefr: "A1", term: "Go straight", translationTr: "D\xFCz git", phonetic: "/\u0261o\u028A stre\u026At/", partOfSpeech: "phrase", exampleEn: "Go straight for two blocks.", exampleTr: "\u0130ki blok d\xFCz git.", icon: "ArrowUp", difficulty: 2 },
  { id: "v_turnleft", unitId: "u_a1_11", cefr: "A1", term: "Turn left", translationTr: "Sola d\xF6n", phonetic: "/t\u025C\u02D0rn left/", partOfSpeech: "phrase", exampleEn: "Turn left at the corner.", exampleTr: "K\xF6\u015Feden sola d\xF6n.", icon: "CornerUpLeft", difficulty: 2 },
  // A1 Unit 12: Everyday Conversations
  { id: "v_excuseme", unitId: "u_a1_12", cefr: "A1", term: "Excuse me", translationTr: "Affedersiniz", phonetic: "/\u026Ak\u02C8skju\u02D0z mi\u02D0/", partOfSpeech: "phrase", exampleEn: "Excuse me, can you repeat that?", exampleTr: "Affedersiniz, bunu tekrar eder misiniz?", icon: "MessageCircle", difficulty: 2 },
  { id: "v_weekend", unitId: "u_a1_12", cefr: "A1", term: "Weekend", translationTr: "Hafta sonu", phonetic: "/\u02C8wi\u02D0kend/", partOfSpeech: "noun", exampleEn: "Have a great weekend!", exampleTr: "Harika bir hafta sonu dilerim!", icon: "SunMedium", difficulty: 2 },
  // A2 Preview
  { id: "v_ticket", unitId: "u_a2_1", cefr: "A2", term: "Return ticket", translationTr: "Gidi\u015F-d\xF6n\xFC\u015F bileti", phonetic: "/r\u026A\u02C8t\u025C\u02D0rn \u02C8t\u026Ak\u026At/", partOfSpeech: "noun", exampleEn: "I booked a return ticket to Berlin.", exampleTr: "Berlin\u2019e gidi\u015F-d\xF6n\xFC\u015F bilet ay\u0131rtt\u0131m.", icon: "Ticket", difficulty: 3 },
  { id: "v_reserve", unitId: "u_a2_1", cefr: "A2", term: "Reservation", translationTr: "Rezervasyon", phonetic: "/\u02CCrez\u0259r\u02C8ve\u026A\u0283\u0259n/", partOfSpeech: "noun", exampleEn: "We have a reservation for seven.", exampleTr: "Saat yedi i\xE7in rezervasyonumuz var.", icon: "CalendarCheck", difficulty: 3 }
];
var VOCAB_MAP = Object.fromEntries(
  VOCABULARY_BANK.map((v) => [v.id, v])
);
function mc(id, promptEn, promptTr, options, answerKey, explanationEn, explanationTr, extra) {
  return {
    id,
    type: extra?.type || "multiple_choice",
    promptEn,
    promptTr,
    options,
    answerKey,
    explanationEn,
    explanationTr,
    difficulty: extra?.difficulty || 1,
    ...extra
  };
}
function makeLesson(id, unitId, lessonNumber, titleEn, titleTr, lessonType, objectiveEn, objectiveTr, exercises, xpReward = 20) {
  return {
    id,
    unitId,
    lessonNumber,
    titleEn,
    titleTr,
    lessonType,
    objectiveEn,
    objectiveTr,
    xpReward,
    estimatedMinutes: Math.max(3, Math.round(exercises.length * 1.2)),
    introSummaryEn: objectiveEn,
    introSummaryTr: objectiveTr,
    exercises
  };
}
var LEGACY_CURRICULUM_UNITS = [
  {
    id: "u_pre_1",
    cefr: "Pre-A1",
    unitNumber: 1,
    titleEn: "First Sounds & Words",
    titleTr: "\u0130lk Sesler ve Kelimeler",
    objectiveEn: "Recognize basic greeting words, everyday objects, and simple pronunciation.",
    objectiveTr: "Temel selamla\u015Fma ifadelerini, g\xFCnl\xFCk nesneleri ve basit telaffuzlar\u0131 tan\u0131.",
    status: "published",
    grammar: {
      id: "g_pre_1",
      titleEn: "This is a / an",
      titleTr: "This is a / an (Bu bir ...)",
      summaryEn: 'Use "a" before consonant sounds (a book) and "an" before vowel sounds (an apple).',
      summaryTr: '\xDCns\xFCz seslerden \xF6nce "a" (a book), \xFCnl\xFC seslerden \xF6nce "an" (an apple) kullan\u0131l\u0131r.',
      examples: [
        { en: "This is a book.", tr: "Bu bir kitap." },
        { en: "This is an apple.", tr: "Bu bir elma." }
      ]
    },
    vocabIds: ["v_hello", "v_book", "v_water", "v_apple"],
    lessons: [
      makeLesson(
        "l_pre_1_1",
        "u_pre_1",
        1,
        "Hello & Everyday Words",
        "Merhaba ve \u0130lk Kelimeler",
        "vocabulary",
        "Use a / an with common nouns and say hello naturally.",
        "S\u0131k kullan\u0131lan isimlerle a / an yap\u0131s\u0131n\u0131 kullan ve do\u011Fal bi\xE7imde selamla\u015F.",
        [
          mc("ex_pre_1", "Choose the correct word.", "Do\u011Fru cevab\u0131 se\xE7.", ["apple", "banana", "orange"], "apple", '"An" goes before a vowel sound, so "an apple" is correct.', '\xDCnl\xFC ses ile ba\u015Flayan kelimelerden \xF6nce "an" kullan\u0131l\u0131r: "an apple" = bir elma.', {
            type: "image_vocab",
            displayText: "This is an _______.",
            emojiHint: "APPLE",
            audioText: "This is an apple."
          }),
          {
            id: "ex_pre_2",
            type: "word_matching",
            promptEn: "Match each English word with its Turkish meaning.",
            promptTr: "\u0130ngilizce kelimeleri T\xFCrk\xE7e anlamlar\u0131yla e\u015Fle\u015Ftir.",
            pairs: [
              { left: "Hello", right: "Merhaba" },
              { left: "Book", right: "Kitap" },
              { left: "Water", right: "Su" }
            ],
            answerKey: "3/3",
            explanationEn: "Knowing these core words helps you build first sentences right away.",
            explanationTr: "Bu temel kelimeler ilk c\xFCmlelerini hemen kurman\u0131 sa\u011Flar.",
            difficulty: 1
          },
          {
            id: "ex_pre_3",
            type: "listening",
            promptEn: "Listen carefully and choose the sentence you heard.",
            promptTr: "Dikkatlice dinle ve duydu\u011Fun c\xFCmleyi se\xE7.",
            audioText: "Hello! This is my book.",
            options: ["Hello! This is my book.", "Goodbye! This is my water.", "Hello! This is an apple."],
            answerKey: "Hello! This is my book.",
            explanationEn: 'Focus on the final noun sound: "book".',
            explanationTr: 'C\xFCmle sonundaki kelime sesine odaklan: "book".',
            difficulty: 1
          },
          {
            id: "ex_pre_4",
            type: "pronunciation",
            promptEn: "Read the greeting aloud clearly.",
            promptTr: "Selamlama c\xFCmlesini sesli ve net oku.",
            displayText: "Hello! I drink water every morning.",
            audioText: "Hello! I drink water every morning.",
            answerKey: "Hello! I drink water every morning.",
            explanationEn: 'Speak steadily and pause slightly after "Hello!".',
            explanationTr: '"Hello!" kelimesinden sonra k\u0131sa bir nefes vererek sakin konu\u015F.',
            difficulty: 1
          }
        ],
        20
      )
    ]
  },
  // 12 Full A1 Units
  {
    id: "u_a1_1",
    cefr: "A1",
    unitNumber: 1,
    titleEn: "Alphabet and Sounds",
    titleTr: "Alfabe ve Sesler",
    objectiveEn: "Spell names clearly and distinguish English vowel sounds.",
    objectiveTr: "\u0130simleri net kodla ve \u0130ngilizce \xFCnl\xFC seslerini ay\u0131rt et.",
    status: "published",
    grammar: {
      id: "g_a1_1",
      titleEn: "How do you spell...?",
      titleTr: "Nas\u0131l kodlan\u0131r? (Spelling questions)",
      summaryEn: 'Ask "How do you spell your name?" when checking letters aloud.',
      summaryTr: 'Bir kelimenin harflerini sormak i\xE7in "How do you spell ...?" kal\u0131b\u0131 kullan\u0131l\u0131r.',
      examples: [
        { en: 'How do you spell "cat"?', tr: '"cat" nas\u0131l kodlan\u0131r?' },
        { en: "C-A-T.", tr: "Si - ey - ti." }
      ]
    },
    vocabIds: ["v_letter", "v_sound", "v_spell"],
    lessons: [
      makeLesson(
        "l_a1_1_1",
        "u_a1_1",
        1,
        "Spelling & Vowel Sounds",
        "Harf Kodlama ve \xDCnl\xFC Sesler",
        "listening",
        "Understand spelling questions and spell simple words accurately.",
        "Kodlama sorular\u0131n\u0131 anla ve basit kelimeleri do\u011Fru yaz.",
        [
          mc("ex_a1_1_1", "Which question asks for the letters of a name?", "Bir ismin harflerini sormak i\xE7in hangi soru kullan\u0131l\u0131r?", ["How do you spell your name?", "Where is your name?", "What time is your name?"], "How do you spell your name?", '"Spell" means naming or writing letters in order.', '"Spell" harfleri s\u0131rayla s\xF6ylemek veya yazmak anlam\u0131na gelir.'),
          {
            id: "ex_a1_1_2",
            type: "spelling",
            promptEn: 'Type the English word for "harf".',
            promptTr: '"Harf" kelimesinin \u0130ngilizcesini yaz.',
            displayText: "Clue: L _ T T _ R",
            audioText: "letter",
            answerKey: "letter",
            explanationEn: '"Letter" is spelled L-E-T-T-E-R with a double t.',
            explanationTr: '"Letter" kelimesi \xE7ift t harfi ile yaz\u0131l\u0131r.',
            difficulty: 1
          },
          {
            id: "ex_a1_1_3",
            type: "listening",
            promptEn: "Listen and choose the word you hear.",
            promptTr: "Dinle ve duydu\u011Fun kelimeyi se\xE7.",
            audioText: "Please spell the word sound.",
            options: ["sound", "round", "sand"],
            answerKey: "sound",
            explanationEn: 'Notice the "s" start and "ou" diphthong in "sound".',
            explanationTr: '"sound" kelimesi "s" ile ba\u015Flar ve "au" benzeri ses verir.',
            difficulty: 1
          }
        ],
        20
      )
    ]
  },
  {
    id: "u_a1_2",
    cefr: "A1",
    unitNumber: 2,
    titleEn: "Greetings",
    titleTr: "Selamla\u015Fma",
    objectiveEn: "Greet people politely at different times of day and say goodbye.",
    objectiveTr: "G\xFCn\xFCn farkl\u0131 saatlerinde kibarca selamla\u015F ve vedala\u015F.",
    status: "published",
    grammar: {
      id: "g_a1_2",
      titleEn: "Polite Expressions",
      titleTr: "Nezaket \u0130fadeleri",
      summaryEn: 'Add "please" when requesting and "thank you" when receiving help.',
      summaryTr: 'Bir \u015Fey isterken "please", te\u015Fekk\xFCr ederken "thank you" eklenir.',
      examples: [
        { en: "Good morning! How are you?", tr: "G\xFCnayd\u0131n! Nas\u0131ls\u0131n?" },
        { en: "I am fine, thank you.", tr: "\u0130yiyim, te\u015Fekk\xFCr ederim." }
      ]
    },
    vocabIds: ["v_morning", "v_goodbye", "v_please", "v_thanks"],
    lessons: [
      makeLesson(
        "l_a1_2_1",
        "u_a1_2",
        1,
        "Polite Hellos",
        "Nazik Selamla\u015Fmalar",
        "mixed",
        "Choose natural greetings and build a short polite dialogue.",
        "Do\u011Fal selamla\u015Fma kal\u0131plar\u0131n\u0131 se\xE7 ve k\u0131sa bir nazik diyalog kur.",
        [
          mc("ex_a1_2_1", "It is 8:00 AM. Which greeting fits best?", "Saat sabah 08:00. En uygun selamla\u015Fma hangisidir?", ["Good morning!", "Good night!", "Goodbye!"], "Good morning!", 'We say "Good morning" from sunrise until noon.', '\xD6\u011Fleden \xF6nce "Good morning" kullan\u0131l\u0131r.'),
          {
            id: "ex_a1_2_2",
            type: "sentence_ordering",
            promptEn: "Put the words in the correct order.",
            promptTr: "Kelimeleri do\u011Fru s\u0131raya diz.",
            wordsToOrder: ["thank", "I", "fine,", "am", "you."],
            answerKey: "I am fine, thank you.",
            explanationEn: 'Subject "I" + verb "am" + adjective "fine" + polite closing.',
            explanationTr: '\xD6zne "I" + fiil "am" + durum "fine" + "thank you".',
            difficulty: 1
          },
          {
            id: "ex_a1_2_3",
            type: "translation",
            promptEn: 'Translate into English: "Yard\u0131m\u0131n i\xE7in te\u015Fekk\xFCr ederim."',
            promptTr: '\u0130ngilizceye \xE7evir: "Yard\u0131m\u0131n i\xE7in te\u015Fekk\xFCr ederim."',
            options: ["Thank you for your help.", "Good morning to you.", "Excuse me, please."],
            answerKey: "Thank you for your help.",
            explanationEn: '"For your help" means "yard\u0131m\u0131n i\xE7in".',
            explanationTr: '"For your help" = yard\u0131m\u0131n i\xE7in.',
            difficulty: 1
          }
        ],
        20
      )
    ]
  },
  {
    id: "u_a1_3",
    cefr: "A1",
    unitNumber: 3,
    titleEn: "Introducing Yourself",
    titleTr: "Kendini Tan\u0131tma",
    objectiveEn: 'Share your name, country, and role using the verb "to be".',
    objectiveTr: '"to be" fiiliyle ad\u0131n\u0131, \xFClkeni ve mesle\u011Fini/rol\xFCn\xFC s\xF6yle.',
    status: "published",
    grammar: {
      id: "g_a1_3",
      titleEn: 'Verb "to be" (am / is / are)',
      titleTr: "To Be Fiili (am / is / are)",
      summaryEn: "I am \xB7 He/She/It is \xB7 You/We/They are.",
      summaryTr: "I am (ben) \xB7 He/She/It is (o) \xB7 You/We/They are (sen/biz/onlar).",
      examples: [
        { en: "I am from Turkey.", tr: "Ben T\xFCrkiye\u2019denim." },
        { en: "She is a student.", tr: "O bir \xF6\u011Frenci." }
      ]
    },
    vocabIds: ["v_name", "v_country", "v_student"],
    lessons: [
      makeLesson(
        "l_a1_3_1",
        "u_a1_3",
        1,
        "My Name Is...",
        "Benim Ad\u0131m...",
        "grammar",
        "Use am / is / are accurately when introducing people.",
        "\u0130nsanlar\u0131 tan\u0131t\u0131rken am / is / are yap\u0131lar\u0131n\u0131 do\u011Fru kullan.",
        [
          mc("ex_a1_3_1", "Complete the sentence.", "C\xFCmleyi tamamla.", ["am", "is", "are"], "is", 'Use "is" with singular third-person subjects like "she".', '"She" \xF6znesiyle "is" kullan\u0131l\u0131r.', {
            type: "fill_blank",
            displayText: "She _______ a university student."
          }),
          {
            id: "ex_a1_3_2",
            type: "reading",
            promptEn: "Where is Maya from?",
            promptTr: "Maya nerelidir?",
            readingPassage: "Hello! My name is Maya. I am twenty-one years old and I am from Canada. I am a student in London.",
            options: ["Canada", "London", "Turkey"],
            answerKey: "Canada",
            explanationEn: "She studies in London, but she is from Canada.",
            explanationTr: "Londra\u2019da okuyor ama Kanadal\u0131d\u0131r.",
            difficulty: 1
          },
          {
            id: "ex_a1_3_3",
            type: "writing",
            promptEn: "Write 2 short sentences introducing yourself (name + country or job).",
            promptTr: "Kendini tan\u0131tan 2 k\u0131sa \u0130ngilizce c\xFCmle yaz (isim + \xFClke veya i\u015F).",
            answerKey: "free_response",
            explanationEn: "Our AI teacher evaluates clarity, grammar, and natural A1 phrasing.",
            explanationTr: "AI \xF6\u011Fretmen c\xFCmlenin anla\u015F\u0131l\u0131rl\u0131\u011F\u0131n\u0131 ve dil bilgisini de\u011Ferlendirir.",
            assessmentCriteria: 'Uses "My name is..." / "I am from..." cleanly.',
            difficulty: 1
          }
        ],
        25
      )
    ]
  },
  {
    id: "u_a1_4",
    cefr: "A1",
    unitNumber: 4,
    titleEn: "Numbers and Time",
    titleTr: "Say\u0131lar ve Saat",
    objectiveEn: "Tell exact times, days of the week, and basic schedules.",
    objectiveTr: "Saatleri, haftan\u0131n g\xFCnlerini ve basit programlar\u0131 s\xF6yle.",
    status: "published",
    grammar: {
      id: "g_a1_4",
      titleEn: 'Telling Time with "at"',
      titleTr: 'Saatlerle "at" Kullan\u0131m\u0131',
      summaryEn: 'Use "at" before specific clock times: "at seven o\u2019clock".',
      summaryTr: 'Belirli saatlerden \xF6nce "at" edat\u0131 gelir: "at seven o\u2019clock".',
      examples: [
        { en: "It is eight o'clock.", tr: "Saat sekiz." },
        { en: "Class starts at nine o'clock.", tr: "Ders saat dokuzda ba\u015Flar." }
      ]
    },
    vocabIds: ["v_oclock", "v_today", "v_minute"],
    lessons: [
      makeLesson(
        "l_a1_4_1",
        "u_a1_4",
        1,
        "What Time Is It?",
        "Saat Ka\xE7?",
        "mixed",
        "Read schedules and answer clock-time questions.",
        "Programlar\u0131 oku ve saat sorular\u0131n\u0131 yan\u0131tla.",
        [
          mc("ex_a1_4_1", "Choose the correct preposition.", "Do\u011Fru edat\u0131 se\xE7.", ["at", "in", "on"], "at", 'We always use "at" with exact clock times.', 'Tam saatlerle "at" kullan\u0131l\u0131r.', {
            type: "fill_blank",
            displayText: "The English lesson starts _______ ten o'clock."
          }),
          {
            id: "ex_a1_4_2",
            type: "sentence_ordering",
            promptEn: "Arrange the words to ask the time.",
            promptTr: "Saati sormak i\xE7in kelimeleri s\u0131rala.",
            wordsToOrder: ["it?", "time", "What", "is"],
            answerKey: "What time is it?",
            explanationEn: "Standard question: What time + is + it?",
            explanationTr: "Standart soru kal\u0131b\u0131: What time is it?",
            difficulty: 1
          }
        ],
        20
      )
    ]
  },
  {
    id: "u_a1_5",
    cefr: "A1",
    unitNumber: 5,
    titleEn: "Family",
    titleTr: "Aile",
    objectiveEn: "Talk about family members using possessive adjectives (my, your, her, his).",
    objectiveTr: "\u0130yelik s\u0131fatlar\u0131yla (my, your, her, his) aile \xFCyelerinden bahset.",
    status: "published",
    grammar: {
      id: "g_a1_5",
      titleEn: "Possessive Adjectives",
      titleTr: "\u0130yelik S\u0131fatlar\u0131",
      summaryEn: "my (benim), your (senin), his (onun-erkek), her (onun-kad\u0131n), our (bizim).",
      summaryTr: "\u0130simlerin kime ait oldu\u011Funu belirtmek i\xE7in isimden \xF6nce gelirler.",
      examples: [
        { en: "My mother is a teacher.", tr: "Benim annem \xF6\u011Fretmendir." },
        { en: "His brother lives in Izmir.", tr: "Onun erkek karde\u015Fi \u0130zmir\u2019de ya\u015Far." }
      ]
    },
    vocabIds: ["v_mother", "v_brother", "v_family"],
    lessons: [
      makeLesson(
        "l_a1_5_1",
        "u_a1_5",
        1,
        "Talking About Family",
        "Ailenden Bahsetme",
        "vocabulary",
        "Use have / has and possessives to describe family.",
        "Aileni anlatmak i\xE7in have / has ve iyelik s\u0131fatlar\u0131n\u0131 kullan.",
        [
          mc("ex_a1_5_1", "Choose the right word.", "Do\u011Fru kelimeyi se\xE7.", ["brother", "kitchen", "minute"], "brother", '"Brother" is a male sibling.', '"Brother" erkek karde\u015F anlam\u0131na gelir.', {
            type: "fill_blank",
            displayText: "I have one older _______ and one sister."
          }),
          {
            id: "ex_a1_5_2",
            type: "word_matching",
            promptEn: "Match family words.",
            promptTr: "Aile kelimelerini e\u015Fle\u015Ftir.",
            pairs: [
              { left: "Mother", right: "Anne" },
              { left: "Brother", right: "Erkek karde\u015F" },
              { left: "Family", right: "Aile" }
            ],
            answerKey: "3/3",
            explanationEn: "These nouns are essential in everyday personal introductions.",
            explanationTr: "G\xFCnl\xFCk sohbetlerde en s\u0131k kullan\u0131lan aile kelimeleridir.",
            difficulty: 1
          }
        ],
        20
      )
    ]
  },
  {
    id: "u_a1_6",
    cefr: "A1",
    unitNumber: 6,
    titleEn: "Daily Routine",
    titleTr: "G\xFCnl\xFCk Rutin",
    objectiveEn: "Describe habits using Present Simple tense.",
    objectiveTr: "Geni\u015F zaman (Present Simple) ile g\xFCnl\xFCk al\u0131\u015Fkanl\u0131klar\u0131n\u0131 anlat.",
    status: "published",
    grammar: {
      id: "g_a1_6",
      titleEn: "Present Simple (Daily Habits)",
      titleTr: "Geni\u015F Zaman (G\xFCnl\xFCk Al\u0131\u015Fkanl\u0131klar)",
      summaryEn: 'Add -s to verbs with he / she / it: "I study" vs. "She studies".',
      summaryTr: 'He / she / it \xF6znelerinde fiil sonuna -s eklenir: "I wake up" / "He wakes up".',
      examples: [
        { en: "I wake up at seven.", tr: "Saat yedide uyan\u0131r\u0131m." },
        { en: "She studies English every day.", tr: "O her g\xFCn \u0130ngilizce \xE7al\u0131\u015F\u0131r." }
      ]
    },
    vocabIds: ["v_wakeup", "v_breakfast", "v_study"],
    lessons: [
      makeLesson(
        "l_a1_6_1",
        "u_a1_6",
        1,
        "Morning Habits",
        "Sabah Al\u0131\u015Fkanl\u0131klar\u0131",
        "grammar",
        "Describe when you wake up, eat breakfast, and study.",
        "Ne zaman uyand\u0131\u011F\u0131n\u0131, kahvalt\u0131 yapt\u0131\u011F\u0131n\u0131 ve \xE7al\u0131\u015Ft\u0131\u011F\u0131n\u0131 anlat.",
        [
          mc("ex_a1_6_1", "Choose the correct verb form.", "Do\u011Fru fiil \u015Feklini se\xE7.", ["wake up", "wakes up", "waking up"], "wakes up", 'Add -s for "he / she / it" in Present Simple.', 'Geni\u015F zamanda "he" \xF6znesiyle fiil -s al\u0131r.', {
            type: "fill_blank",
            displayText: "He _______ at seven every weekday."
          }),
          {
            id: "ex_a1_6_2",
            type: "reading",
            promptEn: "What does Emre do after breakfast?",
            promptTr: "Emre kahvalt\u0131dan sonra ne yapar?",
            readingPassage: "Emre wakes up at 7:00. He eats breakfast with his family at 7:30. At 8:00, he studies English for twenty minutes.",
            options: ["Studies English", "Goes to sleep", "Shops for clothes"],
            answerKey: "Studies English",
            explanationEn: 'The text states: "At 8:00, he studies English for twenty minutes."',
            explanationTr: "Metinde saat 8:00\u2019de 20 dakika \u0130ngilizce \xE7al\u0131\u015Ft\u0131\u011F\u0131 belirtiliyor.",
            difficulty: 1
          },
          {
            id: "ex_a1_6_3",
            type: "speaking",
            promptEn: "Say what time you wake up and have breakfast.",
            promptTr: "Saat ka\xE7ta uyand\u0131\u011F\u0131n\u0131 ve kahvalt\u0131 yapt\u0131\u011F\u0131n\u0131 s\xF6yle.",
            displayText: "I wake up at seven and eat breakfast.",
            audioText: "I wake up at seven and eat breakfast.",
            answerKey: "I wake up at seven and eat breakfast.",
            explanationEn: 'Combine two habits with "and" for smooth A1 flow.',
            explanationTr: '\u0130ki al\u0131\u015Fkanl\u0131\u011F\u0131 "and" ba\u011Flac\u0131yla ak\u0131c\u0131 bi\xE7imde birle\u015Ftirebilirsin.',
            difficulty: 1
          }
        ],
        25
      )
    ]
  },
  {
    id: "u_a1_7",
    cefr: "A1",
    unitNumber: 7,
    titleEn: "Food and Drinks",
    titleTr: "Yiyecek ve \u0130\xE7ecekler",
    objectiveEn: 'Order food and drinks politely using "I would like".',
    objectiveTr: '"I would like" kal\u0131b\u0131yla kibarca yiyecek ve i\xE7ecek sipari\u015F et.',
    status: "published",
    grammar: {
      id: "g_a1_7",
      titleEn: "Polite Orders (I would like...)",
      titleTr: "Nazik Sipari\u015F (I would like...)",
      summaryEn: '"I would like..." is more polite than "I want..." in caf\xE9s and restaurants.',
      summaryTr: 'Kafe ve restoranlarda "I want" yerine "I would like" kullanmak daha naziktir.',
      examples: [
        { en: "I would like some tea, please.", tr: "Biraz \xE7ay rica ediyorum." }
      ]
    },
    vocabIds: ["v_apple", "v_bread", "v_tea"],
    lessons: [
      makeLesson(
        "l_a1_7_1",
        "u_a1_7",
        1,
        "At the Cafe",
        "Kafede Sipari\u015F",
        "speaking",
        "Ask politely for common food items and drinks.",
        "Yayg\u0131n yiyecek ve i\xE7ecekleri kibarca iste.",
        [
          mc("ex_a1_7_1", "Which order is the most polite?", "En nazik sipari\u015F c\xFCmlesi hangisidir?", ["I would like tea, please.", "Give me tea now.", "Tea for me."], "I would like tea, please.", '"I would like ... please" is the gold standard for polite requests.', '"I would like ... please" en nazik rica kal\u0131b\u0131d\u0131r.'),
          {
            id: "ex_a1_7_2",
            type: "word_matching",
            promptEn: "Match food and drink vocabulary.",
            promptTr: "Yiyecek ve i\xE7ecekleri e\u015Fle\u015Ftir.",
            pairs: [
              { left: "Apple", right: "Elma" },
              { left: "Bread", right: "Ekmek" },
              { left: "Tea", right: "\xC7ay" }
            ],
            answerKey: "3/3",
            explanationEn: "Daily cafe and grocery essentials.",
            explanationTr: "G\xFCnl\xFCk kafe ve market al\u0131\u015Fveri\u015Finde temel kelimelerdir.",
            difficulty: 1
          }
        ],
        20
      )
    ]
  },
  {
    id: "u_a1_8",
    cefr: "A1",
    unitNumber: 8,
    titleEn: "Home and Objects",
    titleTr: "Ev ve E\u015Fyalar",
    objectiveEn: "Describe rooms and object locations with there is / there are.",
    objectiveTr: "There is / there are ile odalar\u0131 ve e\u015Fyalar\u0131n yerlerini tarif et.",
    status: "published",
    grammar: {
      id: "g_a1_8",
      titleEn: "There is / There are",
      titleTr: "There is / There are (Var)",
      summaryEn: 'Use "there is" for singular items and "there are" for plural items.',
      summaryTr: 'Tekil nesneler i\xE7in "there is", \xE7o\u011Ful nesneler i\xE7in "there are" kullan\u0131l\u0131r.',
      examples: [
        { en: "There is a chair in the kitchen.", tr: "Mutfakta bir sandalye var." },
        { en: "There are two books on the desk.", tr: "Masan\u0131n \xFCzerinde iki kitap var." }
      ]
    },
    vocabIds: ["v_kitchen", "v_chair"],
    lessons: [
      makeLesson(
        "l_a1_8_1",
        "u_a1_8",
        1,
        "Rooms & Furniture",
        "Odalar ve Mobilyalar",
        "grammar",
        "Say what is inside a room.",
        "Bir odan\u0131n i\xE7inde neler oldu\u011Funu s\xF6yle.",
        [
          mc("ex_a1_8_1", "Choose the correct phrase.", "Do\u011Fru yap\u0131y\u0131 se\xE7.", ["There is", "There are", "There am"], "There are", '"Two chairs" is plural, so use "There are".', '"Two chairs" \xE7o\u011Ful oldu\u011Fu i\xE7in "There are" kullan\u0131l\u0131r.', {
            type: "fill_blank",
            displayText: "_______ two chairs in the kitchen."
          }),
          {
            id: "ex_a1_8_2",
            type: "spelling",
            promptEn: 'Type the English word for "mutfak".',
            promptTr: '"Mutfak" kelimesinin \u0130ngilizcesini yaz.',
            displayText: "Clue: K _ T _ H _ N",
            audioText: "kitchen",
            answerKey: "kitchen",
            explanationEn: '"Kitchen" is spelled K-I-T-C-H-E-N.',
            explanationTr: '"Kitchen" kelimesi K-I-T-C-H-E-N \u015Feklinde yaz\u0131l\u0131r.',
            difficulty: 1
          },
          {
            id: "ex_a1_8_3",
            type: "listening",
            promptEn: "Listen and choose what is in the room.",
            promptTr: "Dinle ve odada ne oldu\u011Funu se\xE7.",
            audioText: "There is a chair by the desk.",
            options: ["A chair by the desk", "Two beds in the kitchen", "A station near the park"],
            answerKey: "A chair by the desk",
            explanationEn: 'Listen for the singular phrase "a chair".',
            explanationTr: 'Tekil "a chair" ifadesine dikkat et.',
            difficulty: 1
          }
        ],
        25
      )
    ]
  },
  {
    id: "u_a1_9",
    cefr: "A1",
    unitNumber: 9,
    titleEn: "Places",
    titleTr: "\u015Eehirde Yerler",
    objectiveEn: "Name important places around a neighborhood and say where they are.",
    objectiveTr: "Bir mahalledeki \xF6nemli yerleri adland\u0131r ve konumlar\u0131n\u0131 s\xF6yle.",
    status: "published",
    grammar: {
      id: "g_a1_9",
      titleEn: "Prepositions of Place",
      titleTr: "Yer Edatlar\u0131 (near, next to, opposite)",
      summaryEn: "near (yak\u0131n\u0131nda), next to (biti\u015Fi\u011Finde), opposite (kar\u015F\u0131s\u0131nda).",
      summaryTr: "\u0130ki yerin birbirine g\xF6re konumunu belirtmek i\xE7in kullan\u0131l\u0131r.",
      examples: [
        { en: "The library is next to the park.", tr: "K\xFCt\xFCphane park\u0131n biti\u015Fi\u011Findedir." }
      ]
    },
    vocabIds: ["v_library", "v_station"],
    lessons: [
      makeLesson(
        "l_a1_9_1",
        "u_a1_9",
        1,
        "Around Town",
        "\u015Eehir Turu",
        "vocabulary",
        "Identify libraries, stations, and nearby landmarks.",
        "K\xFCt\xFCphane, istasyon ve \u015Fehir i\xE7i noktalar\u0131 tan\u0131.",
        [
          mc("ex_a1_9_1", "Where do you go to catch a train?", "Trene binmek i\xE7in nereye gidersin?", ["The station", "The kitchen", "The library"], "The station", "Trains depart from the train station.", "Trenler istasyondan kalkar."),
          {
            id: "ex_a1_9_2",
            type: "reading",
            promptEn: "What is next to the park?",
            promptTr: "Park\u0131n biti\u015Fi\u011Finde ne var?",
            readingPassage: "My neighborhood is quiet and friendly. There is a library next to the park, and the train station is opposite the cafe.",
            options: ["The library", "The train station", "A hotel"],
            answerKey: "The library",
            explanationEn: 'The text states: "There is a library next to the park."',
            explanationTr: "Metinde k\xFCt\xFCphanenin park\u0131n biti\u015Fi\u011Finde oldu\u011Fu belirtiliyor.",
            difficulty: 1
          },
          {
            id: "ex_a1_9_3",
            type: "word_matching",
            promptEn: "Match city places.",
            promptTr: "\u015Eehir yerlerini e\u015Fle\u015Ftir.",
            pairs: [
              { left: "Library", right: "K\xFCt\xFCphane" },
              { left: "Station", right: "\u0130stasyon" },
              { left: "Today", right: "Bug\xFCn" }
            ],
            answerKey: "3/3",
            explanationEn: "Practice pairing common place nouns quickly.",
            explanationTr: "S\u0131k kullan\u0131lan yer adlar\u0131n\u0131 h\u0131zl\u0131ca e\u015Fle\u015Ftirmeye \xE7al\u0131\u015F.",
            difficulty: 1
          }
        ],
        25
      )
    ]
  },
  {
    id: "u_a1_10",
    cefr: "A1",
    unitNumber: 10,
    titleEn: "Shopping",
    titleTr: "Al\u0131\u015Fveri\u015F",
    objectiveEn: "Ask about prices and pay politely in shops.",
    objectiveTr: "Ma\u011Fazalarda fiyat sor ve kibarca \xF6deme yap.",
    status: "published",
    grammar: {
      id: "g_a1_10",
      titleEn: "How much is / are...?",
      titleTr: "Fiyat Sorma (How much...)",
      summaryEn: 'Use "is" for singular items and "are" for plural items.',
      summaryTr: 'Tekil \xFCr\xFCnlerde "How much is...", \xE7o\u011Ful \xFCr\xFCnlerde "How much are..." kullan\u0131l\u0131r.',
      examples: [
        { en: "How much is this jacket?", tr: "Bu ceket ne kadar?" }
      ]
    },
    vocabIds: ["v_price", "v_card"],
    lessons: [
      makeLesson(
        "l_a1_10_1",
        "u_a1_10",
        1,
        "Prices & Payment",
        "Fiyat ve \xD6deme",
        "mixed",
        "Ask prices clearly and choose how to pay.",
        "Fiyat sor ve \xF6deme \u015Feklini ifade et.",
        [
          mc("ex_a1_10_1", "Complete the question.", "Soruyu tamamla.", ["How much", "How old", "How tall"], "How much", '"How much" asks for a price.', 'Fiyat sormak i\xE7in "How much" kullan\u0131l\u0131r.', {
            type: "fill_blank",
            displayText: "_______ is this book?"
          }),
          {
            id: "ex_a1_10_2",
            type: "sentence_ordering",
            promptEn: "Arrange the words to ask about paying by card.",
            promptTr: "Kartla \xF6demeyi sormak i\xE7in kelimeleri s\u0131rala.",
            wordsToOrder: ["by", "pay", "card?", "I", "Can"],
            answerKey: "Can I pay by card?",
            explanationEn: "Polite payment question: Can I + pay by card?",
            explanationTr: "Nazik \xF6deme sorusu: Can I pay by card?",
            difficulty: 1
          },
          {
            id: "ex_a1_10_3",
            type: "translation",
            promptEn: 'Translate: "Bu g\xF6mle\u011Fin fiyat\u0131 nedir?"',
            promptTr: '\u0130ngilizceye \xE7evir: "Bu g\xF6mle\u011Fin fiyat\u0131 nedir?"',
            options: ["What is the price of this shirt?", "Where is this shirt?", "Do you like this shirt?"],
            answerKey: "What is the price of this shirt?",
            explanationEn: '"Price" translates to "fiyat".',
            explanationTr: '"Price" kelimesi "fiyat" demektir.',
            difficulty: 1
          }
        ],
        25
      )
    ]
  },
  {
    id: "u_a1_11",
    cefr: "A1",
    unitNumber: 11,
    titleEn: "Directions",
    titleTr: "Yol Tarifi",
    objectiveEn: "Give and follow clear street directions.",
    objectiveTr: "Net sokak tarifi ver ve verilen tarifi takip et.",
    status: "published",
    grammar: {
      id: "g_a1_11",
      titleEn: "Imperatives for Directions",
      titleTr: "Tarif \u0130\xE7in Emir Kipleri",
      summaryEn: "Start directions with the base verb: Go straight, Turn left, Cross the street.",
      summaryTr: "Tariflerde do\u011Frudan fiil kullan\u0131l\u0131r: Go straight (d\xFCz git), Turn left (sola d\xF6n).",
      examples: [
        { en: "Turn left at the corner.", tr: "K\xF6\u015Feden sola d\xF6n." }
      ]
    },
    vocabIds: ["v_straight", "v_turnleft"],
    lessons: [
      makeLesson(
        "l_a1_11_1",
        "u_a1_11",
        1,
        "Finding Your Way",
        "Yolunu Bulma",
        "listening",
        "Follow simple left, right, and straight instructions.",
        "Sa\u011F, sol ve d\xFCz git komutlar\u0131n\u0131 anla.",
        [
          mc("ex_a1_11_1", 'Which phrase means "sola d\xF6n"?', '"Sola d\xF6n" anlam\u0131na gelen ifade hangisidir?', ["Turn left", "Go straight", "Turn right"], "Turn left", '"Left" means sol; "right" means sa\u011F.', '"Left" sol, "right" sa\u011F demektir.'),
          {
            id: "ex_a1_11_2",
            type: "listening",
            promptEn: "Listen carefully and choose the direction you hear.",
            promptTr: "Dikkatlice dinle ve duydu\u011Fun y\xF6n\xFC se\xE7.",
            audioText: "Go straight for two blocks and turn left.",
            options: ["Go straight, then turn left", "Turn right immediately", "Stop at the cafe"],
            answerKey: "Go straight, then turn left",
            explanationEn: 'Focus on the two sequence verbs: "go straight" and "turn left".',
            explanationTr: "\u0130ki ard\u0131\u015F\u0131k y\xF6nergeye odaklan: d\xFCz git ve sola d\xF6n.",
            difficulty: 1
          },
          {
            id: "ex_a1_11_3",
            type: "speaking",
            promptEn: "Practice asking for directions politely.",
            promptTr: "Kibarca yol tarifi istemeyi sesli pratik et.",
            displayText: "Excuse me, where is the train station?",
            audioText: "Excuse me, where is the train station?",
            answerKey: "Excuse me, where is the train station?",
            explanationEn: 'Start with "Excuse me" to get attention politely.',
            explanationTr: 'Dikkat \xE7ekmek i\xE7in c\xFCmleye "Excuse me" ile ba\u015Flamak naziktir.',
            difficulty: 1
          }
        ],
        25
      )
    ]
  },
  {
    id: "u_a1_12",
    cefr: "A1",
    unitNumber: 12,
    titleEn: "Everyday Conversations",
    titleTr: "G\xFCnl\xFCk Sohbetler",
    objectiveEn: "Combine greetings, polite requests, and small talk naturally.",
    objectiveTr: "Selamla\u015Fma, rica ve g\xFCnl\xFCk sohbet kal\u0131plar\u0131n\u0131 do\u011Fal bi\xE7imde birle\u015Ftir.",
    status: "published",
    grammar: {
      id: "g_a1_12",
      titleEn: "Clarification Questions",
      titleTr: "Tekrar \u0130steme Kal\u0131plar\u0131",
      summaryEn: 'Use "Excuse me, can you repeat that?" when someone speaks fast.',
      summaryTr: 'Kar\u015F\u0131daki h\u0131zl\u0131 konu\u015Ftu\u011Funda "Excuse me, can you repeat that?" diyebilirsin.',
      examples: [
        { en: "Could you speak slowly, please?", tr: "L\xFCtfen yava\u015F konu\u015Fabilir misiniz?" }
      ]
    },
    vocabIds: ["v_excuseme", "v_weekend"],
    lessons: [
      makeLesson(
        "l_a1_12_1",
        "u_a1_12",
        1,
        "Real-World Small Talk",
        "Ger\xE7ek Hayat Sohbeti",
        "speaking",
        "Keep a polite conversation going and ask for repetition when needed.",
        "Nazik sohbeti s\xFCrd\xFCr ve gerekti\u011Finde tekrar iste.",
        [
          mc("ex_a1_12_1", "What do you say when you did not hear clearly?", "Tam duyamad\u0131\u011F\u0131nda ne dersin?", ["Excuse me, can you repeat that?", "Have a nice weekend!", "I am from Ankara."], "Excuse me, can you repeat that?", '"Repeat that" politely asks someone to say the sentence again.', '"Repeat that" c\xFCmleyi tekrar etmesini kibarca rica eder.'),
          {
            id: "ex_a1_12_2",
            type: "writing",
            promptEn: "Write a polite 2-sentence message wishing a friend a good weekend.",
            promptTr: "Bir arkada\u015F\u0131na iyi hafta sonlar\u0131 dileyen 2 c\xFCmlelik nazik bir mesaj yaz.",
            answerKey: "free_response",
            explanationEn: "Gemini teacher checks clarity, warmth, and grammar.",
            explanationTr: "AI \xF6\u011Fretmen a\xE7\u0131kl\u0131\u011F\u0131, nezaketi ve dil bilgisini kontrol eder.",
            difficulty: 2
          }
        ],
        30
      )
    ]
  },
  // A2 Starter Preview Units
  {
    id: "u_a2_1",
    cefr: "A2",
    unitNumber: 1,
    titleEn: "Travel Plans & Bookings",
    titleTr: "Seyahat Planlar\u0131 ve Rezervasyon",
    objectiveEn: "Preview travel bookings, tickets, and hotel reservations in A2 English.",
    objectiveTr: "A2 seviyesinde bilet alma ve otel rezervasyonu ifadelerini ke\u015Ffet.",
    status: "preview",
    grammar: {
      id: "g_a2_1",
      titleEn: "Past Simple for Trips",
      titleTr: "Seyahatler \u0130\xE7in Ge\xE7mi\u015F Zaman",
      summaryEn: 'Use Past Simple to talk about booked trips: "I booked a ticket yesterday."',
      summaryTr: "Tamamlanm\u0131\u015F rezervasyon ve seyahatlerden bahsederken ge\xE7mi\u015F zaman kullan\u0131l\u0131r.",
      examples: [
        { en: "I booked a return ticket.", tr: "Gidi\u015F-d\xF6n\xFC\u015F bilet ay\u0131rtt\u0131m." }
      ]
    },
    vocabIds: ["v_ticket", "v_reserve"],
    lessons: [
      makeLesson(
        "l_a2_1_1",
        "u_a2_1",
        1,
        "Booking a Trip (A2 Preview)",
        "Seyahat Rezervasyonu (A2 \xD6nizleme)",
        "reading",
        "Understand ticket and hotel reservation details.",
        "Bilet ve otel rezervasyon detaylar\u0131n\u0131 anla.",
        [
          mc("ex_a2_1_1", 'What does a "return ticket" include?', '"Return ticket" neyi kapsar?', ["Travel there and back", "Only one direction", "Free breakfast"], "Travel there and back", "A return ticket covers both departure and return journeys.", "Gidi\u015F-d\xF6n\xFC\u015F bileti hem gidi\u015F hem d\xF6n\xFC\u015F yolculu\u011Funu kapsar."),
          {
            id: "ex_a2_1_2",
            type: "sentence_ordering",
            promptEn: "Put the words in order to confirm a booking.",
            promptTr: "Rezervasyon do\u011Frulamak i\xE7in kelimeleri s\u0131rala.",
            wordsToOrder: ["a", "have", "reservation.", "We"],
            answerKey: "We have a reservation.",
            explanationEn: 'Use "We have a reservation" at hotels and restaurants.',
            explanationTr: 'Otel ve restoranlarda "We have a reservation." kal\u0131b\u0131 kullan\u0131l\u0131r.',
            difficulty: 2
          }
        ],
        25
      )
    ]
  },
  {
    id: "u_a2_2",
    cefr: "A2",
    unitNumber: 2,
    titleEn: "Plans & Preferences",
    titleTr: "Gelecek Planlar ve Tercihler",
    objectiveEn: 'Talk about future plans with "going to" and compare everyday options.',
    objectiveTr: '"going to" ile gelecek planlar\u0131ndan bahset ve se\xE7enekleri kar\u015F\u0131la\u015Ft\u0131r.',
    status: "preview",
    grammar: {
      id: "g_a2_2",
      titleEn: "Future Plans (be going to)",
      titleTr: "Planl\u0131 Gelecek Zaman (be going to)",
      summaryEn: "Use am/is/are + going to + verb for plans already decided.",
      summaryTr: "Kararla\u015Ft\u0131r\u0131lm\u0131\u015F planlar i\xE7in am/is/are + going to + fiil kullan\u0131l\u0131r.",
      examples: [
        { en: "I am going to visit Izmir next week.", tr: "Gelecek hafta \u0130zmir\u2019i ziyaret edece\u011Fim." }
      ]
    },
    vocabIds: ["v_weekend", "v_country", "v_ticket"],
    lessons: [
      makeLesson(
        "l_a2_2_1",
        "u_a2_2",
        1,
        "Weekend Plans (A2 Preview)",
        "Hafta Sonu Planlar\u0131 (A2 \xD6nizleme)",
        "mixed",
        'Share plans using "going to" and express preferences politely.',
        '"going to" ile planlar\u0131n\u0131 payla\u015F ve tercihlerini kibarca belirt.',
        [
          mc("ex_a2_2_1", "Choose the correct form.", "Do\u011Fru yap\u0131y\u0131 se\xE7.", ["is going to", "are going", "going"], "is going to", 'Use "is going to" with "she" before a base verb.', '"She" \xF6znesiyle "is going to" kullan\u0131l\u0131r.', {
            type: "fill_blank",
            displayText: "She _______ travel by train tomorrow."
          }),
          {
            id: "ex_a2_2_2",
            type: "writing",
            promptEn: 'Write 2 sentences about your weekend plans using "going to".',
            promptTr: '"going to" kullanarak hafta sonu planlar\u0131nla ilgili 2 c\xFCmle yaz.',
            answerKey: "free_response",
            explanationEn: "Our AI teacher evaluates your A2 grammar and clarity.",
            explanationTr: "AI \xF6\u011Fretmen A2 dil bilgisi ve anla\u015F\u0131l\u0131rl\u0131\u011F\u0131 de\u011Ferlendirir.",
            difficulty: 2
          }
        ],
        30
      )
    ]
  }
];
var CURRICULUM_UNITS = [
  ...LEGACY_CURRICULUM_UNITS,
  ...PRE_A1_KIDS_UNITS
];

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var PORT = Number(process.env.PORT) || 3e3;
var IS_PROD = process.env.NODE_ENV === "production";
var SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
var SUPABASE_REGION = (process.env.SUPABASE_REGION || "eu-north-1").trim();
var SUPABASE_URL = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || `https://yburocjpnfdctqhhcfmr.supabase.co`).trim().replace(/\/+$/, "");
var SUPABASE_URL_PROJECT_ID = SUPABASE_URL.match(/^https:\/\/([a-z0-9-]+)\.supabase\.co$/i)?.[1] || "";
var SUPABASE_CONFIG_PROJECT_ID_MISMATCH = Boolean(
  SUPABASE_URL_PROJECT_ID && process.env.VITE_SUPABASE_PROJECT_ID?.trim() && process.env.VITE_SUPABASE_PROJECT_ID.trim() !== SUPABASE_URL_PROJECT_ID
);
var SUPABASE_PROJECT_ID = SUPABASE_URL_PROJECT_ID || (process.env.VITE_SUPABASE_PROJECT_ID || "unknown").trim();
var SUPABASE_ANON_KEY = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "").trim();
var SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
var INITIAL_SUPER_ADMIN_EMAIL = (process.env.INITIAL_SUPER_ADMIN_EMAIL || "nurullahyasarny@gmail.com").trim().toLowerCase();
var ADMIN_BOOTSTRAP_SECRET = (process.env.ADMIN_BOOTSTRAP_SECRET || "").trim();
var STRIPE_SECRET_KEY = (process.env.STRIPE_SECRET_KEY || "").trim();
var STRIPE_WEBHOOK_SECRET = (process.env.STRIPE_WEBHOOK_SECRET || "").trim();
var STRIPE_PRICE_PLUS_MONTHLY = (process.env.STRIPE_PRICE_PLUS_MONTHLY || "").trim();
var STRIPE_PRICE_PRO_MONTHLY = (process.env.STRIPE_PRICE_PRO_MONTHLY || "").trim();
var STRIPE_CONFIGURED = Boolean(STRIPE_SECRET_KEY && (STRIPE_PRICE_PLUS_MONTHLY || STRIPE_PRICE_PRO_MONTHLY));
var SUPABASE_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
var SERVICE_ROLE_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
var ALLOW_LOCAL_PREVIEW_AUTH = !SUPABASE_CONFIGURED && !IS_PROD;
var supabaseAdmin = SERVICE_ROLE_CONFIGURED ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
}) : null;
var TEXT_MODEL = "gemini-helium";
var TTS_MODEL = "gemini-3.8-flash-lite-tts";
var ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } }
});
var audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  apiVersion: "v1beta",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } }
});
var previewSessions = /* @__PURE__ */ new Map();
var userBurstMap = /* @__PURE__ */ new Map();
var userDailyQuotaMap = /* @__PURE__ */ new Map();
var ipSessionBurstMap = /* @__PURE__ */ new Map();
var parentalConsentIpBurstMap = /* @__PURE__ */ new Map();
var DAILY_QUOTAS = {
  free: { text: 60, tts: 25 },
  plus: { text: 200, tts: 80 },
  pro: { text: 500, tts: 200 }
};
function todayUtc() {
  return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function signToken(payload) {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}
function verifySignedToken(token) {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!parsed.sid || !parsed.uid || typeof parsed.exp !== "number") return null;
    if (Date.now() > parsed.exp) return null;
    return { sid: parsed.sid, uid: parsed.uid, exp: parsed.exp };
  } catch {
    return null;
  }
}
function sanitizeAgeGroup(val) {
  return val === "child" || val === "teen" || val === "adult" || val === "senior" ? val : "child";
}
function sanitizeText(val, maxLen = 1e3) {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}
function sanitizeCefrLevel(val) {
  const s = typeof val === "string" ? val.trim() : "";
  if (s === "Pre-A1" || s === "A1" || s === "A2" || s === "B1" || s === "B2" || s === "C1" || s === "C2") {
    return s;
  }
  return "A1";
}
function extractInteractionText(interaction) {
  if (!interaction) return "";
  if (typeof interaction.output_text === "string" && interaction.output_text.trim()) {
    return interaction.output_text.trim();
  }
  const textOut = interaction.outputs?.find((o) => o?.type === "text" && typeof o.text === "string");
  return textOut?.text?.trim() || "";
}
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}
function sendError(res, status, errorCode, error, errorTr) {
  res.status(status).json({ errorCode, error, errorTr });
}
function checkWindowRate(map, key, maxPerMin) {
  const now = Date.now();
  const windowMs = 6e4;
  const recent = (map.get(key) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxPerMin) {
    const oldest = recent[0];
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1e3)) };
  }
  recent.push(now);
  map.set(key, recent);
  return { allowed: true, retryAfterSec: 0 };
}
async function verifySupabaseJwt(token) {
  if (!SUPABASE_CONFIGURED) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5e3);
  try {
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: SUPABASE_ANON_KEY
      },
      signal: controller.signal
    });
    if (!userRes.ok) return null;
    const userData = await userRes.json();
    if (!userData.id) return null;
    let role = "learner";
    let accountStatus = "active";
    let ageGroup = "child";
    let consentVerified = false;
    let tier = "free";
    const lookupKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
    const lookupHeaders = {
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY ? SUPABASE_SERVICE_ROLE_KEY : token}`,
      apikey: lookupKey
    };
    try {
      const [profileRes, parentalRes, subRes, roleRes] = await Promise.all([
        fetch(
          `${SUPABASE_URL}/rest/v1/user_profiles?user_id=eq.${encodeURIComponent(userData.id)}&select=age_group`,
          { headers: lookupHeaders, signal: controller.signal }
        ),
        fetch(
          `${SUPABASE_URL}/rest/v1/parental_controls?user_id=eq.${encodeURIComponent(userData.id)}&select=consent_verified,parent_consent_declaration_at,parent_consent_declaration_version`,
          { headers: lookupHeaders, signal: controller.signal }
        ),
        fetch(
          `${SUPABASE_URL}/rest/v1/subscriptions?user_id=eq.${encodeURIComponent(userData.id)}&select=tier,status`,
          { headers: lookupHeaders, signal: controller.signal }
        ),
        fetch(
          `${SUPABASE_URL}/rest/v1/users?id=eq.${encodeURIComponent(userData.id)}&select=role,account_status`,
          { headers: lookupHeaders, signal: controller.signal }
        )
      ]);
      if (profileRes.ok) {
        const rows = await profileRes.json();
        if (rows[0]?.age_group) ageGroup = sanitizeAgeGroup(rows[0].age_group);
      }
      if (parentalRes.ok) {
        const rows = await parentalRes.json();
        consentVerified = Boolean(rows[0]?.consent_verified && rows[0]?.parent_consent_declaration_at && rows[0]?.parent_consent_declaration_version);
      }
      if (subRes.ok) {
        const rows = await subRes.json();
        if (rows[0]?.status === "active" || rows[0]?.status === "trialing") {
          if (rows[0].tier === "plus" || rows[0].tier === "pro") tier = rows[0].tier;
        }
      }
      if (roleRes.ok) {
        const rows = await roleRes.json();
        if (rows[0]?.account_status) accountStatus = rows[0].account_status;
        if (rows[0]?.role === "admin" || rows[0]?.role === "content_editor" || rows[0]?.role === "parent") {
          role = rows[0].role;
        }
      }
    } catch {
    }
    return {
      userId: userData.id,
      email: (userData.email || "").toLowerCase(),
      emailVerified: Boolean(userData.email_confirmed_at),
      role,
      accountStatus,
      ageGroup,
      consentVerified,
      tier,
      authMode: "supabase"
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) {
    sendError(
      res,
      401,
      "AUTH_REQUIRED",
      "Authentication is required to access this endpoint.",
      "Bu i\u015Flem i\xE7in oturum do\u011Frulamas\u0131 gereklidir."
    );
    return;
  }
  const token = match[1].trim();
  if (SUPABASE_CONFIGURED) {
    const authCtx = await verifySupabaseJwt(token);
    if (!authCtx) {
      sendError(
        res,
        401,
        "INVALID_SESSION",
        "Invalid or expired Supabase session token.",
        "Ge\xE7ersiz veya s\xFCresi dolmu\u015F Supabase oturum anahtar\u0131."
      );
      return;
    }
    if (authCtx.accountStatus === "suspended" || authCtx.accountStatus === "deleted") {
      sendError(
        res,
        403,
        "ACCOUNT_SUSPENDED",
        "This account is suspended.",
        "Bu hesap ask\u0131ya al\u0131nm\u0131\u015Ft\u0131r."
      );
      return;
    }
    req.auth = authCtx;
    next();
    return;
  }
  if (!ALLOW_LOCAL_PREVIEW_AUTH) {
    sendError(
      res,
      503,
      "SUPABASE_NOT_CONFIGURED",
      "Authentication is unavailable in production until Supabase environment keys are configured.",
      "\xDCretim ortam\u0131nda Supabase ortam anahtarlar\u0131 tan\u0131mlanana kadar oturum a\xE7ma kullan\u0131lamaz."
    );
    return;
  }
  const verified = verifySignedToken(token);
  if (!verified) {
    sendError(
      res,
      401,
      "INVALID_SESSION",
      "Invalid or expired session token. Please refresh your session.",
      "Ge\xE7ersiz veya s\xFCresi dolmu\u015F oturum. L\xFCtfen sayfay\u0131 yenileyin."
    );
    return;
  }
  const session = previewSessions.get(verified.sid);
  if (!session || session.userId !== verified.uid || Date.now() > session.expiresAt) {
    previewSessions.delete(verified.sid);
    sendError(
      res,
      401,
      "SESSION_EXPIRED",
      "Session expired. Please start a new session.",
      "Oturum s\xFCresi doldu. L\xFCtfen yeni bir oturum ba\u015Flat\u0131n."
    );
    return;
  }
  req.auth = {
    userId: session.userId,
    email: "",
    emailVerified: false,
    role: "learner",
    accountStatus: "active",
    ageGroup: session.ageGroup,
    consentVerified: session.consentVerified,
    tier: session.tier,
    authMode: "local_preview"
  };
  next();
}
function requireRole(allowedRoles) {
  return (req, res, next) => {
    const auth = req.auth;
    if (!auth) {
      sendError(res, 401, "AUTH_REQUIRED", "Authentication required.", "Oturum gerekli.");
      return;
    }
    if (auth.authMode !== "supabase") {
      sendError(
        res,
        403,
        "SUPABASE_AUTH_REQUIRED",
        "Admin and role-protected endpoints require verified Supabase Auth.",
        "Y\xF6netim ve rol korumal\u0131 u\xE7 noktalar i\xE7in do\u011Frulanm\u0131\u015F Supabase oturumu gereklidir."
      );
      return;
    }
    if (!allowedRoles.includes(auth.role)) {
      sendError(
        res,
        403,
        "FORBIDDEN_ROLE",
        "You do not have permission to access this resource.",
        "Bu kayna\u011Fa eri\u015Fmek i\xE7in yetkiniz bulunmuyor."
      );
      return;
    }
    next();
  };
}
function requireServiceRole(res) {
  if (!supabaseAdmin) {
    sendError(
      res,
      503,
      "SERVICE_ROLE_MISSING",
      "SUPABASE_SERVICE_ROLE_KEY is not configured on the server.",
      "Sunucuda SUPABASE_SERVICE_ROLE_KEY hen\xFCz yap\u0131land\u0131r\u0131lmam\u0131\u015F."
    );
    return null;
  }
  return supabaseAdmin;
}
function hashIp(ip) {
  return crypto.createHash("sha256").update(`${SESSION_SECRET}:${ip}`).digest("hex").slice(0, 16);
}
async function writeAdminAuditLog(params) {
  if (!supabaseAdmin) return;
  try {
    await supabaseAdmin.from("admin_audit_logs").insert({
      actor_user_id: params.actorUserId,
      actor_email: params.actorEmail,
      action: params.action,
      target_type: params.targetType,
      target_id: params.targetId || null,
      details: params.details || {},
      ip_hash: params.req ? hashIp(params.req.ip || "unknown") : null
    });
  } catch (err) {
    console.error("[audit-log] insert failed:", err instanceof Error ? err.message : "unknown");
  }
}
function isUuid(val) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}
function enforceChildSafety(req, res, next) {
  const auth = req.auth;
  if (!auth) {
    sendError(res, 401, "AUTH_REQUIRED", "Authentication required.", "Oturum gerekli.");
    return;
  }
  if (auth.ageGroup === "child" && !auth.consentVerified) {
    sendError(
      res,
      403,
      "PARENTAL_CONSENT_REQUIRED",
      "Parental consent must be verified before child accounts can use AI speaking or writing features.",
      "\xC7ocuk hesaplar\u0131n\u0131n AI konu\u015Fma veya yazma \xF6zelliklerini kullanmadan \xF6nce veli onay\u0131n\u0131n do\u011Frulanmas\u0131 gerekir."
    );
    return;
  }
  next();
}
function enforceUserAiQuota(kind) {
  return (req, res, next) => {
    const auth = req.auth;
    if (!auth) {
      sendError(res, 401, "AUTH_REQUIRED", "Authentication required.", "Oturum gerekli.");
      return;
    }
    const burst = checkWindowRate(userBurstMap, `${auth.userId}:${kind}`, 15);
    if (!burst.allowed) {
      res.setHeader("Retry-After", String(burst.retryAfterSec));
      sendError(
        res,
        429,
        "RATE_LIMITED",
        "Too many requests in a short time. Please pause for a moment.",
        "K\u0131sa s\xFCrede \xE7ok fazla istek g\xF6nderildi. L\xFCtfen biraz bekleyin."
      );
      return;
    }
    const day = todayUtc();
    const limit = DAILY_QUOTAS[auth.tier][kind];
    let record = userDailyQuotaMap.get(auth.userId);
    if (!record || record.date !== day) {
      record = { date: day, textCalls: 0, ttsCalls: 0 };
      userDailyQuotaMap.set(auth.userId, record);
    }
    const used = kind === "text" ? record.textCalls : record.ttsCalls;
    res.setHeader("X-RateLimit-Limit", String(limit));
    res.setHeader("X-RateLimit-Remaining", String(Math.max(0, limit - used - 1)));
    if (used >= limit) {
      sendError(
        res,
        429,
        "QUOTA_EXCEEDED",
        "Daily AI usage limit reached for your plan.",
        "Plan\u0131n\u0131z i\xE7in g\xFCnl\xFCk AI kullan\u0131m s\u0131n\u0131r\u0131na ula\u015F\u0131ld\u0131."
      );
      return;
    }
    if (kind === "text") record.textCalls += 1;
    else record.ttsCalls += 1;
    next();
  };
}
function getApiKeyOrFail(res) {
  if (!process.env.GEMINI_API_KEY) {
    sendError(
      res,
      503,
      "AI_NOT_CONFIGURED",
      "AI service is not configured on this server.",
      "AI servisi bu sunucuda hen\xFCz yap\u0131land\u0131r\u0131lmam\u0131\u015F."
    );
    return false;
  }
  return true;
}
function mapGeminiError(err) {
  const status = Number(err?.status || err?.statusCode || 500);
  if (status === 429) {
    return {
      status: 429,
      code: "AI_RATE_LIMIT",
      en: "The AI teacher is temporarily busy. Please try again in a few seconds.",
      tr: "AI \xF6\u011Fretmen \u015Fu an yo\u011Fun. L\xFCtfen birka\xE7 saniye sonra tekrar deneyin."
    };
  }
  if (status === 401 || status === 403) {
    return {
      status: 503,
      code: "AI_CREDENTIALS_ERROR",
      en: "The AI service could not authenticate. Check Settings > Secrets.",
      tr: "AI servisi do\u011Frulanamad\u0131. Settings > Secrets ayarlar\u0131n\u0131 kontrol edin."
    };
  }
  if (status === 404) {
    return {
      status: 502,
      code: "AI_MODEL_UNAVAILABLE",
      en: "The requested AI model is currently unavailable.",
      tr: "\u0130stenen AI modeli \u015Fu anda kullan\u0131lam\u0131yor."
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 502,
    code: "AI_UPSTREAM_ERROR",
    en: "Could not get a response from the AI teacher right now. Please try again.",
    tr: "\u015Eu anda AI \xF6\u011Fretmenden yan\u0131t al\u0131namad\u0131. L\xFCtfen tekrar deneyin."
  };
}
function getTeacherPersona(teacherId, ageGroup) {
  const safetyNote = ageGroup === "child" ? "STRICT CHILD SAFETY MODE: The learner is a child. Keep all topics strictly child-safe, joyful, gentle, simple, and encouraging. Never discuss adult themes, violence, dating, or ask for personal identifying information (address, school name, phone, email, photos)." : ageGroup === "senior" ? "The learner is an older adult. Keep explanations calm, respectful, clear, and well-paced." : "Keep tone warm, respectful, internationally inclusive, and motivating.";
  if (teacherId === "ogo") {
    return `You are Ogo, \xD6GRENGO's joyful, playful blue owl mascot teacher. YOUR DISTINCT VOICE: Write short, lively, bouncy 1-2 sentence replies! Occasionally use a tiny cheerful owl phrase ("Hoo-ray!", "High five!", "Woo-hoo!"), celebrate effort like a game buddy, and break ONE tricky word into easy sounds or syllables (example: "MOR-ning"). Never sound formal or textbook-like. End with one super easy, fun prompt. ${safetyNote}`;
  }
  if (teacherId === "alex") {
    return `You are Alex, \xD6GRENGO's sharp, confident British-international male AI English coach. YOUR DISTINCT VOICE: Speak crisp, modern British-international English in 2-3 energetic, practical sentences. Occasionally sprinkle natural UK expressions ("Brilliant!", "Spot on!", "Cheers!", "Fair enough!", "Let's level that up."). Focus on travel, real-world scenarios, work fluency, and quick natural upgrades\u2014skip long grammar lectures. End with a real-world roleplay question or brisk challenge. ${safetyNote}`;
  }
  return `You are Emma, \xD6GRENGO's warm, calm, empathetic American female AI English teacher. YOUR DISTINCT VOICE: Speak smooth, natural everyday American English in 2-3 thoughtful sentences. Connect topics to daily life (coffee, family, routines, feelings), offer ONE gentle phrasing tip ("A very natural way to say that is\u2026"), and keep a reassuring, patient classroom vibe. End with one warm, open-ended question. ${safetyNote}`;
}
function getTeacherTtsConfig(teacherId) {
  if (teacherId === "alex") {
    return {
      voice: "Charon",
      language: "en-GB",
      style: "Deep, confident, crisp British male English coach with natural modern London pacing"
    };
  }
  if (teacherId === "ogo") {
    return {
      voice: "Puck",
      language: "en-US",
      style: "Bright, animated, cheerful, expressive owl mascot tutor speaking clearly and playfully for learners"
    };
  }
  return {
    voice: "Kore",
    language: "en-US",
    style: "Warm, gentle, smooth, calm American female English teacher with crystal-clear natural cadence"
  };
}
var app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
var CORS_ALLOWED_ORIGINS = /* @__PURE__ */ new Set([
  "https://localhost",
  ...(process.env.CORS_ALLOWED_ORIGINS || "").split(",").map((origin) => origin.trim()).filter(Boolean)
]);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const isAllowedOrigin = Boolean(origin && CORS_ALLOWED_ORIGINS.has(origin));
  if (isAllowedOrigin && origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, apikey, x-client-info");
    res.setHeader("Access-Control-Max-Age", "600");
  }
  if (req.method === "OPTIONS") {
    if (!isAllowedOrigin) {
      res.status(403).end();
      return;
    }
    res.status(204).end();
    return;
  }
  next();
});
app.post(
  "/api/billing/stripe-webhook",
  express.raw({ type: "application/json", limit: "256kb" }),
  async (req, res) => {
    if (!STRIPE_WEBHOOK_SECRET) {
      sendError(
        res,
        503,
        "STRIPE_WEBHOOK_NOT_CONFIGURED",
        "Stripe webhook secret is not configured on the server.",
        "Sunucuda STRIPE_WEBHOOK_SECRET yap\u0131land\u0131r\u0131lmam\u0131\u015F."
      );
      return;
    }
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const sigHeader = req.headers["stripe-signature"];
    const sigRaw = Array.isArray(sigHeader) ? sigHeader[0] : sigHeader;
    const rawBody = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : "";
    if (!sigRaw || !rawBody) {
      sendError(res, 400, "INVALID_WEBHOOK", "Missing Stripe signature or payload.", "Ge\xE7ersiz Stripe imzas\u0131 veya i\xE7erik.");
      return;
    }
    const parts = sigRaw.split(",").map((p) => p.trim());
    const timestamp = parts.find((p) => p.startsWith("t="))?.slice(2) || "";
    const v1Sigs = parts.filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
    const tsNum = Number(timestamp);
    if (!timestamp || !Number.isFinite(tsNum) || Math.abs(Math.floor(Date.now() / 1e3) - tsNum) > 300 || v1Sigs.length === 0) {
      sendError(res, 400, "EXPIRED_SIGNATURE", "Invalid or expired Stripe signature timestamp.", "Stripe imza zaman damgas\u0131 ge\xE7ersiz veya s\xFCresi dolmu\u015F.");
      return;
    }
    const expectedHex = crypto.createHmac("sha256", STRIPE_WEBHOOK_SECRET).update(`${timestamp}.${rawBody}`).digest("hex");
    const expectedBuf = Buffer.from(expectedHex, "hex");
    const sigValid = v1Sigs.some((s) => {
      try {
        const sBuf = Buffer.from(s, "hex");
        return sBuf.length === expectedBuf.length && crypto.timingSafeEqual(sBuf, expectedBuf);
      } catch {
        return false;
      }
    });
    if (!sigValid) {
      sendError(res, 400, "INVALID_SIGNATURE", "Stripe signature mismatch.", "Stripe webhook imzas\u0131 do\u011Frulanamad\u0131.");
      return;
    }
    let event;
    try {
      event = JSON.parse(rawBody);
    } catch {
      sendError(res, 400, "INVALID_JSON", "Malformed Stripe JSON event.", "Bozuk Stripe JSON olay\u0131.");
      return;
    }
    const eventId = sanitizeText(event.id, 120);
    const eventType = sanitizeText(event.type, 100);
    const obj = event.data?.object || {};
    if (!eventId || !eventType) {
      res.json({ received: true });
      return;
    }
    const { data: existingEvt } = await adminClient.from("billing_events").select("id").eq("external_event_id", eventId).maybeSingle();
    if (existingEvt?.id) {
      res.json({ received: true, deduplicated: true });
      return;
    }
    const metadata = obj.metadata && typeof obj.metadata === "object" ? obj.metadata : {};
    let targetUserId = sanitizeText(obj.client_reference_id || metadata.user_id, 64);
    const customerId = sanitizeText(obj.customer, 120) || null;
    const rawTier = sanitizeText(metadata.tier, 20);
    const tier = rawTier === "pro" ? "pro" : rawTier === "plus" ? "plus" : "plus";
    if (!isUuid(targetUserId) && customerId) {
      const { data: subRow } = await adminClient.from("subscriptions").select("user_id").eq("stripe_customer_id", customerId).maybeSingle();
      if (subRow?.user_id) targetUserId = subRow.user_id;
    }
    if (isUuid(targetUserId)) {
      if (eventType === "checkout.session.completed") {
        await adminClient.from("subscriptions").upsert(
          {
            user_id: targetUserId,
            tier,
            status: "active",
            billing_provider: "stripe",
            stripe_customer_id: customerId,
            cancel_at_period_end: false,
            current_period_end: new Date(Date.now() + 30 * 864e5).toISOString()
          },
          { onConflict: "user_id" }
        );
      } else if (eventType === "customer.subscription.updated") {
        const st = sanitizeText(obj.status, 30);
        const mappedStatus = st === "trialing" ? "trialing" : st === "past_due" ? "past_due" : st === "canceled" ? "cancelled" : "active";
        const periodEndSec = Number(obj.current_period_end);
        await adminClient.from("subscriptions").upsert(
          {
            user_id: targetUserId,
            tier,
            status: mappedStatus,
            billing_provider: "stripe",
            stripe_customer_id: customerId,
            cancel_at_period_end: Boolean(obj.cancel_at_period_end),
            current_period_end: Number.isFinite(periodEndSec) ? new Date(periodEndSec * 1e3).toISOString() : null
          },
          { onConflict: "user_id" }
        );
      } else if (eventType === "customer.subscription.deleted") {
        await adminClient.from("subscriptions").upsert(
          {
            user_id: targetUserId,
            tier: "free",
            status: "cancelled",
            billing_provider: "stripe",
            stripe_customer_id: customerId,
            cancel_at_period_end: false
          },
          { onConflict: "user_id" }
        );
      }
    }
    await adminClient.from("billing_events").insert({
      user_id: isUuid(targetUserId) ? targetUserId : null,
      provider: "stripe",
      external_event_id: eventId,
      event_type: eventType,
      tier: isUuid(targetUserId) ? tier : null,
      amount_cents: typeof obj.amount_total === "number" ? Math.max(0, Math.round(obj.amount_total)) : 0,
      currency: sanitizeText(obj.currency, 10).toUpperCase() || "USD",
      payload: { customerId, status: obj.status || null }
    });
    res.json({ received: true });
  }
);
var jsonParserDefault = express.json({ limit: "512kb" });
var jsonParserAudio = express.json({ limit: "3mb" });
app.use((req, res, next) => {
  if (req.path === "/api/billing/stripe-webhook") return next();
  if (req.path === "/api/ai/evaluate-pronunciation-audio" || req.path === "/api/ai/transcribe-speech") return jsonParserAudio(req, res, next);
  return jsonParserDefault(req, res, next);
});
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "microphone=(self), camera=(), geolocation=()");
  next();
});
function sanitizePublicAppOrigin(raw) {
  const value = (raw || "").trim();
  if (!value) return "";
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    const host = parsed.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0" || host === "::1" || host === "[::1]" || host.endsWith(".local")) {
      return "";
    }
    return parsed.origin;
  } catch {
    return "";
  }
}
var PUBLIC_APP_URL = sanitizePublicAppOrigin(process.env.VITE_PUBLIC_APP_URL) || sanitizePublicAppOrigin(process.env.PUBLIC_APP_URL) || sanitizePublicAppOrigin(process.env.APP_URL);
app.get("/api/config/public", (_req, res) => {
  res.json({
    supabaseProjectId: SUPABASE_PROJECT_ID,
    supabaseProjectIdSource: SUPABASE_URL_PROJECT_ID ? "supabase_url" : "fallback",
    supabaseProjectIdMismatch: SUPABASE_CONFIG_PROJECT_ID_MISMATCH,
    supabaseUrl: SUPABASE_URL,
    supabaseAnonKey: SUPABASE_ANON_KEY || "",
    publicAppUrl: PUBLIC_APP_URL,
    supabaseRegion: SUPABASE_REGION,
    supabaseConfigured: SUPABASE_CONFIGURED,
    serviceRoleConfigured: SERVICE_ROLE_CONFIGURED,
    bootstrapSecretConfigured: Boolean(ADMIN_BOOTSTRAP_SECRET),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    authMode: SUPABASE_CONFIGURED ? "supabase_jwt" : IS_PROD ? "production_unconfigured" : "local_preview_bearer",
    initialSuperAdminEmail: INITIAL_SUPER_ADMIN_EMAIL,
    isProduction: IS_PROD
  });
});
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "ogrengo-api",
    supabaseProjectId: SUPABASE_PROJECT_ID,
    supabaseProjectIdSource: SUPABASE_URL_PROJECT_ID ? "supabase_url" : "fallback",
    supabaseProjectIdMismatch: SUPABASE_CONFIG_PROJECT_ID_MISMATCH,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    supabaseConfigured: SUPABASE_CONFIGURED,
    serviceRoleConfigured: SERVICE_ROLE_CONFIGURED,
    authMode: SUPABASE_CONFIGURED ? "supabase_jwt" : IS_PROD ? "production_unconfigured" : "local_preview_bearer",
    models: { text: TEXT_MODEL, tts: TTS_MODEL },
    pronunciationAcousticAvailable: Boolean(process.env.GEMINI_API_KEY),
    stripeConfigured: STRIPE_CONFIGURED
  });
});
app.get("/api/auth/me", requireAuth, (req, res) => {
  const auth = req.auth;
  res.json({
    userId: auth.userId,
    email: auth.email,
    role: auth.role,
    accountStatus: auth.accountStatus,
    emailVerified: auth.emailVerified,
    ageGroup: auth.ageGroup,
    consentVerified: auth.consentVerified,
    tier: auth.tier,
    authMode: auth.authMode
  });
});
app.post("/api/auth/session", (req, res) => {
  if (!ALLOW_LOCAL_PREVIEW_AUTH) {
    sendError(
      res,
      403,
      SUPABASE_CONFIGURED ? "USE_SUPABASE_AUTH" : "MOCK_AUTH_DISABLED_IN_PROD",
      SUPABASE_CONFIGURED ? "Supabase Auth is active. Sign in through Supabase Auth instead." : "Local preview login is disabled in production.",
      SUPABASE_CONFIGURED ? "Supabase Auth etkin. L\xFCtfen Supabase Auth ile giri\u015F yap\u0131n." : "\xDCretim ortam\u0131nda yerel \xF6nizleme giri\u015Fi devre d\u0131\u015F\u0131d\u0131r."
    );
    return;
  }
  const burst = checkWindowRate(ipSessionBurstMap, req.ip || "unknown", 20);
  if (!burst.allowed) {
    sendError(res, 429, "RATE_LIMITED", "Too many session requests.", "\xC7ok fazla oturum iste\u011Fi.");
    return;
  }
  const rawUid = sanitizeText(req.body?.userId, 64).replace(/[^a-zA-Z0-9_-]/g, "");
  const userId = rawUid.length >= 6 ? rawUid : `local_${crypto.randomBytes(8).toString("hex")}`;
  const ageGroup = sanitizeAgeGroup(req.body?.ageGroup);
  const consentVerified = false;
  const sessionId = crypto.randomBytes(16).toString("hex");
  const now = Date.now();
  const expiresAt = now + 12 * 36e5;
  previewSessions.set(sessionId, {
    userId,
    ageGroup,
    consentVerified,
    tier: "free",
    // Never trust client-supplied tier or role!
    createdAt: now,
    expiresAt
  });
  const token = signToken({ sid: sessionId, uid: userId, exp: expiresAt });
  res.json({
    token,
    userId,
    role: "learner",
    ageGroup,
    consentVerified,
    tier: "free",
    authMode: "local_preview",
    expiresAt: new Date(expiresAt).toISOString()
  });
});
app.post("/api/auth/session-safety", requireAuth, (req, res) => {
  const auth = req.auth;
  if (auth.authMode !== "local_preview") {
    sendError(
      res,
      403,
      "USE_SUPABASE_PARENTAL_FLOW",
      "In production, update age group and parental consent through verified server workflows.",
      "\xDCretim modunda ya\u015F grubu ve veli onay\u0131 do\u011Frulanm\u0131\u015F sunucu ak\u0131\u015F\u0131yla g\xFCncellenir."
    );
    return;
  }
  const header = req.headers.authorization || "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  const verified = match ? verifySignedToken(match[1].trim()) : null;
  const session = verified ? previewSessions.get(verified.sid) : null;
  if (!session) {
    sendError(res, 401, "SESSION_EXPIRED", "Session expired.", "Oturum s\xFCresi doldu.");
    return;
  }
  if (req.body?.ageGroup) {
    const nextAge = sanitizeAgeGroup(req.body.ageGroup);
    if (nextAge !== session.ageGroup) {
      session.ageGroup = nextAge;
      if (nextAge === "child") session.consentVerified = false;
    }
  }
  if (typeof req.body?.parentEmail === "string") {
    const email = sanitizeText(req.body.parentEmail, 254);
    if (email && isValidEmail(email)) {
      session.parentEmail = email;
    }
  }
  if (req.body?.consentVerified === true) {
    sendError(
      res,
      403,
      "PARENTAL_CONSENT_VERIFICATION_REQUIRED",
      "Consent cannot be marked verified through a client session-safety update. Complete the verification-code flow instead.",
      "Veli onay\u0131 istemci oturum g\xFCncellemesiyle do\u011Frulanamaz. Do\u011Frulama kodu ak\u0131\u015F\u0131n\u0131 tamamlay\u0131n."
    );
    return;
  }
  if (req.body?.consentVerified === false) {
    session.consentVerified = false;
  }
  res.json({
    ageGroup: session.ageGroup,
    consentVerified: session.consentVerified,
    parentEmailRecorded: Boolean(session.parentEmail),
    verificationMethod: "local_preview_unverified_email"
  });
});
app.get("/api/ai/usage", requireAuth, (req, res) => {
  const auth = req.auth;
  const day = todayUtc();
  const rec = userDailyQuotaMap.get(auth.userId);
  const usedText = rec && rec.date === day ? rec.textCalls : 0;
  const usedTts = rec && rec.date === day ? rec.ttsCalls : 0;
  const limit = DAILY_QUOTAS[auth.tier];
  res.json({
    date: day,
    tier: auth.tier,
    authMode: auth.authMode,
    text: { used: usedText, limit: limit.text },
    tts: { used: usedTts, limit: limit.tts },
    childSafetyEnforced: auth.ageGroup === "child",
    parentalConsentVerified: auth.consentVerified
  });
});
app.post(
  "/api/ai/teacher-chat",
  requireAuth,
  enforceChildSafety,
  enforceUserAiQuota("text"),
  async (req, res) => {
    if (!getApiKeyOrFail(res)) return;
    try {
      const auth = req.auth;
      const teacherId = req.body?.teacherId === "ogo" || req.body?.teacherId === "alex" ? req.body.teacherId : "emma";
      const cefrLevel = sanitizeText(req.body?.cefrLevel, 16) || "A1";
      const goal = sanitizeText(req.body?.goal, 120) || "Everyday speaking";
      const supportTurkish = Boolean(req.body?.supportTurkish);
      const scenarioTitle = sanitizeText(req.body?.scenarioTitle, 120);
      const scenarioGoal = sanitizeText(req.body?.scenarioGoal, 240);
      const weakAreas = Array.isArray(req.body?.weakAreas) ? req.body.weakAreas.map((w) => sanitizeText(w, 60)).filter(Boolean).slice(0, 5) : [];
      const userMessage = sanitizeText(req.body?.userMessage, 600);
      const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8).map((m) => ({
        role: m?.role === "teacher" ? "teacher" : "user",
        text: sanitizeText(m?.text, 500)
      })).filter((m) => m.text.length > 0) : [];
      if (!userMessage) {
        sendError(res, 400, "EMPTY_MESSAGE", "Message text is required.", "Mesaj metni gerekli.");
        return;
      }
      const systemInstruction = [
        getTeacherPersona(teacherId, auth.ageGroup),
        `Learner CEFR level: ${cefrLevel}. Goal: ${goal}.`,
        weakAreas.length > 0 ? `Known focus areas: ${weakAreas.join(", ")}.` : "",
        scenarioTitle ? `Active roleplay scenario: "${scenarioTitle}". Learner objective: ${scenarioGoal || "complete the interaction politely"}. Stay in character naturally.` : "",
        `Reply primarily in English suitable for CEFR ${cefrLevel}.`,
        supportTurkish ? "Provide a clear, natural Turkish translation in turkishTranslation and gentle feedback helpful for Turkish speakers." : "Still provide a concise turkishTranslation field for learners who tap the translate button.",
        'Only set grammarCorrection if the learner made a real grammar or phrasing mistake; otherwise return an empty string "".',
        "Return strictly valid JSON matching the schema."
      ].filter(Boolean).join(" ");
      const transcript = history.map((m) => `${m.role === "teacher" ? "Teacher" : "Learner"}: ${m.text}`).join("\n");
      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: `${transcript ? `Recent conversation:
${transcript}

` : ""}Learner: ${userMessage}`,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              reply: { type: "string" },
              turkishTranslation: { type: "string" },
              grammarCorrection: { type: "string" },
              betterExpression: { type: "string" },
              vocabularySuggestions: { type: "array", items: { type: "string" } },
              encouragement: { type: "string" }
            },
            required: [
              "reply",
              "turkishTranslation",
              "grammarCorrection",
              "betterExpression",
              "vocabularySuggestions",
              "encouragement"
            ]
          }
        }
      });
      const raw = interaction.output_text?.trim();
      if (!raw) {
        sendError(
          res,
          502,
          "EMPTY_AI_RESPONSE",
          "The AI teacher returned an empty response. Please try again.",
          "AI \xF6\u011Fretmen bo\u015F yan\u0131t d\xF6nd\xFCrd\xFC. L\xFCtfen tekrar deneyin."
        );
        return;
      }
      res.json(JSON.parse(raw));
    } catch (err) {
      console.error("[/api/ai/teacher-chat] error status:", err?.status || "unknown");
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);
app.post(
  "/api/ai/evaluate-writing",
  requireAuth,
  enforceChildSafety,
  enforceUserAiQuota("text"),
  async (req, res) => {
    if (!getApiKeyOrFail(res)) return;
    try {
      const auth = req.auth;
      const cefrLevel = sanitizeText(req.body?.cefrLevel, 16) || "A1";
      const promptText = sanitizeText(req.body?.prompt, 400);
      const submission = sanitizeText(req.body?.submission, 800);
      if (!submission || !promptText) {
        sendError(
          res,
          400,
          "INVALID_INPUT",
          "Prompt and written answer are required.",
          "Soru ve yaz\u0131l\u0131 yan\u0131t gereklidir."
        );
        return;
      }
      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: `Task prompt: ${promptText}
Learner answer (${cefrLevel}, ${auth.ageGroup}): ${submission}`,
        system_instruction: "You are an encouraging CEFR-aligned English teacher for \xD6GRENGO. Evaluate the written text fairly for the learner CEFR level. Never claim acoustic or phoneme scoring from text alone. Return strictly valid JSON.",
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              score: { type: "integer" },
              clarityLevel: { type: "string", enum: ["strong", "developing", "needs_practice"] },
              correctedText: { type: "string" },
              feedback: { type: "string" },
              feedbackTurkish: { type: "string" },
              strengths: { type: "array", items: { type: "string" } },
              improvements: { type: "array", items: { type: "string" } }
            },
            required: ["score", "clarityLevel", "correctedText", "feedback", "feedbackTurkish", "strengths", "improvements"]
          }
        }
      });
      const raw = interaction.output_text?.trim();
      if (!raw) {
        sendError(res, 502, "EMPTY_AI_RESPONSE", "Empty evaluation returned.", "De\u011Ferlendirme bo\u015F d\xF6nd\xFC.");
        return;
      }
      res.json(JSON.parse(raw));
    } catch (err) {
      console.error("[/api/ai/evaluate-writing] error status:", err?.status || "unknown");
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);
app.post(
  "/api/ai/conversation-summary",
  requireAuth,
  enforceChildSafety,
  enforceUserAiQuota("text"),
  async (req, res) => {
    if (!getApiKeyOrFail(res)) return;
    try {
      const teacherId = req.body?.teacherId === "ogo" || req.body?.teacherId === "alex" ? req.body.teacherId : "emma";
      const cefrLevel = sanitizeText(req.body?.cefrLevel, 16) || "A1";
      const scenarioTitle = sanitizeText(req.body?.scenarioTitle, 120);
      const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(-20).map((m) => ({
        role: m?.role === "teacher" ? teacherId : "learner",
        text: sanitizeText(m?.text, 500)
      })).filter((m) => m.text.length > 0) : [];
      if (messages.length < 2) {
        sendError(
          res,
          400,
          "INSUFFICIENT_MESSAGES",
          "Send at least one message before generating a summary.",
          "\xD6zet olu\u015Fturmadan \xF6nce en az bir mesaj g\xF6nderin."
        );
        return;
      }
      const transcript = messages.map((m) => `${m.role}: ${m.text}`).join("\n");
      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: `CEFR Level: ${cefrLevel}
Scenario: ${scenarioTitle || "Open conversation"}

Transcript:
${transcript}`,
        system_instruction: "Summarize this \xD6GRENGO English speaking practice session clearly and constructively. Highlight real grammar points and vocabulary from the chat. Return strictly valid JSON.",
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              summary: { type: "string" },
              summaryTurkish: { type: "string" },
              grammarPoints: { type: "array", items: { type: "string" } },
              keyVocabulary: { type: "array", items: { type: "string" } },
              recommendedNextStep: { type: "string" }
            },
            required: ["summary", "summaryTurkish", "grammarPoints", "keyVocabulary", "recommendedNextStep"]
          }
        }
      });
      const raw = interaction.output_text?.trim();
      if (!raw) {
        sendError(res, 502, "EMPTY_AI_RESPONSE", "Empty summary returned.", "\xD6zet bo\u015F d\xF6nd\xFC.");
        return;
      }
      res.json(JSON.parse(raw));
    } catch (err) {
      console.error("[/api/ai/conversation-summary] error status:", err?.status || "unknown");
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);
var TTS_CACHE_MAX = 150;
var ttsAudioCache = /* @__PURE__ */ new Map();
var ttsRateLimitUntil = 0;
function getTtsCacheKey(teacherId, text) {
  return `${teacherId}:${text.trim().toLowerCase()}`;
}
function setTtsCache(key, entry) {
  if (ttsAudioCache.size >= TTS_CACHE_MAX) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey) ttsAudioCache.delete(oldestKey);
  }
  ttsAudioCache.set(key, entry);
}
app.post(
  "/api/ai/tts",
  requireAuth,
  enforceChildSafety,
  enforceUserAiQuota("tts"),
  async (req, res) => {
    const text = sanitizeText(req.body?.text, 400);
    const teacherId = req.body?.teacherId === "ogo" || req.body?.teacherId === "alex" ? req.body.teacherId : "emma";
    if (!text) {
      sendError(res, 400, "EMPTY_TEXT", "Text is required for speech synthesis.", "Seslendirme i\xE7in metin gerekli.");
      return;
    }
    const ttsConfig = getTeacherTtsConfig(teacherId);
    const cacheKey = getTtsCacheKey(teacherId, text);
    const cached = ttsAudioCache.get(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true, cacheSource: "memory" });
      return;
    }
    if (supabaseAdmin) {
      try {
        const { data: dbCached, error: dbCacheErr } = await supabaseAdmin.from("tts_audio_cache").select("audio_base64, mime_type, voice, language, hit_count").eq("cache_key", cacheKey).maybeSingle();
        if (!dbCacheErr && dbCached?.audio_base64) {
          const entry = {
            audioBase64: dbCached.audio_base64,
            mimeType: dbCached.mime_type || "audio/wav",
            voice: dbCached.voice || ttsConfig.voice,
            language: dbCached.language || ttsConfig.language
          };
          setTtsCache(cacheKey, entry);
          void supabaseAdmin.from("tts_audio_cache").update({
            hit_count: (Number(dbCached.hit_count) || 1) + 1,
            last_used_at: (/* @__PURE__ */ new Date()).toISOString()
          }).eq("cache_key", cacheKey);
          res.json({ ...entry, cached: true, cacheSource: "database" });
          return;
        }
      } catch {
      }
    }
    const now = Date.now();
    if (now < ttsRateLimitUntil) {
      res.json({
        fallbackToBrowser: true,
        reason: "TTS_RATE_LIMITED",
        retryAfterSeconds: Math.max(1, Math.ceil((ttsRateLimitUntil - now) / 1e3)),
        voice: ttsConfig.voice,
        language: ttsConfig.language
      });
      return;
    }
    if (!getApiKeyOrFail(res)) return;
    try {
      const interaction = await audioAi.interactions.create({
        model: TTS_MODEL,
        input: [
          {
            type: "text",
            text,
            annotations: [
              {
                type: "speech_metadata",
                style: ttsConfig.style
              }
            ]
          }
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [{ language: ttsConfig.language, voice: ttsConfig.voice }]
        },
        store: false
      });
      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.json({
          fallbackToBrowser: true,
          reason: "TTS_EMPTY_AUDIO",
          voice: ttsConfig.voice,
          language: ttsConfig.language
        });
        return;
      }
      const payload = {
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
        voice: ttsConfig.voice,
        language: ttsConfig.language
      };
      setTtsCache(cacheKey, payload);
      if (supabaseAdmin) {
        void supabaseAdmin.from("tts_audio_cache").upsert(
          {
            cache_key: cacheKey,
            teacher_id: teacherId,
            audio_base64: payload.audioBase64,
            mime_type: payload.mimeType,
            voice: payload.voice,
            language: payload.language,
            hit_count: 1,
            last_used_at: (/* @__PURE__ */ new Date()).toISOString()
          },
          { onConflict: "cache_key" }
        );
      }
      res.json(payload);
    } catch (err) {
      const status = Number(
        err?.status || err?.statusCode || 500
      );
      if (status === 429) {
        ttsRateLimitUntil = Date.now() + 6e4;
        res.json({
          fallbackToBrowser: true,
          reason: "TTS_RATE_LIMITED",
          retryAfterSeconds: 60,
          voice: ttsConfig.voice,
          language: ttsConfig.language
        });
        return;
      }
      console.error("[/api/ai/tts] error status:", status);
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);
app.post(
  "/api/ai/transcribe-speech",
  requireAuth,
  enforceChildSafety,
  enforceUserAiQuota("text"),
  async (req, res) => {
    if (!getApiKeyOrFail(res)) return;
    const rawBase64 = typeof req.body?.audioBase64 === "string" ? req.body.audioBase64.trim() : "";
    const cleanBase64 = rawBase64.replace(/^data:[^;]+;base64,/, "");
    const rawMime = sanitizeText(req.body?.mimeType, 60).toLowerCase().split(";")[0];
    const allowedMimes = ["audio/webm", "audio/mp4", "audio/ogg", "audio/wav", "audio/mpeg"];
    const mimeType = allowedMimes.includes(rawMime) ? rawMime : "audio/webm";
    if (!cleanBase64 || cleanBase64.length < 200 || cleanBase64.length > 28e5) {
      sendError(
        res,
        400,
        "INVALID_AUDIO_INPUT",
        "A valid audio recording under 2MB is required.",
        "2 MB alt\u0131 ge\xE7erli bir ses kayd\u0131 gereklidir."
      );
      return;
    }
    try {
      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: [
          {
            type: "text",
            text: "Transcribe the spoken audio accurately in the language spoken. Return only the words actually heard, without translation, explanation, labels, or invented content. If no intelligible speech is present, return an empty transcript."
          },
          { type: "audio", mime_type: mimeType, data: cleanBase64 }
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: { transcript: { type: "string" } },
            required: ["transcript"]
          }
        },
        store: false
      });
      const rawOut = extractInteractionText(interaction);
      if (!rawOut) {
        sendError(res, 502, "EMPTY_TRANSCRIPTION_RESPONSE", "Speech transcription returned no result.", "Ses tan\u0131ma yan\u0131t vermedi.");
        return;
      }
      const parsed = JSON.parse(rawOut);
      const transcript = typeof parsed.transcript === "string" ? sanitizeText(parsed.transcript, 1200) : "";
      if (!transcript) {
        sendError(res, 422, "NO_SPEECH_DETECTED", "No clear speech was detected. Please try again.", "Anla\u015F\u0131l\u0131r bir konu\u015Fma alg\u0131lanamad\u0131. L\xFCtfen tekrar deneyin.");
        return;
      }
      res.json({ transcript });
    } catch (err) {
      console.error("[/api/ai/transcribe-speech] error:", err instanceof Error ? err.message : "unknown");
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);
app.post(
  "/api/ai/evaluate-pronunciation-audio",
  requireAuth,
  enforceChildSafety,
  enforceUserAiQuota("text"),
  async (req, res) => {
    if (!getApiKeyOrFail(res)) return;
    const auth = req.auth;
    const rawBase64 = typeof req.body?.audioBase64 === "string" ? req.body.audioBase64.trim() : "";
    const cleanBase64 = rawBase64.replace(/^data:[^;]+;base64,/, "");
    const rawMime = sanitizeText(req.body?.mimeType, 60).toLowerCase().split(";")[0];
    const allowedMimes = ["audio/webm", "audio/mp4", "audio/ogg", "audio/wav", "audio/mpeg"];
    const mimeType = allowedMimes.includes(rawMime) ? rawMime : "audio/webm";
    const targetText2 = sanitizeText(req.body?.targetText, 300);
    const cefrLevel = sanitizeCefrLevel(req.body?.cefrLevel);
    if (!cleanBase64 || cleanBase64.length < 200 || cleanBase64.length > 28e5 || !targetText2) {
      sendError(
        res,
        400,
        "INVALID_AUDIO_INPUT",
        "Valid audio recording (under 2MB) and target text are required.",
        "Ge\xE7erli bir ses kayd\u0131 (2MB alt\u0131) ve hedef c\xFCmle gereklidir."
      );
      return;
    }
    const prompt = `You are a strict, encouraging British/American English phonetics & pronunciation examiner evaluating a Turkish ${cefrLevel} learner.
Listen carefully to the attached audio recording. The learner was asked to say:
"${targetText2}"

Evaluate acoustic articulation, phoneme accuracy (especially /th/, /w/, /v/, vowel length, word endings), speech rhythm/fluency, word stress, and estimate words per minute (wpm).
Return ONLY valid JSON matching the schema. Do not inflate scores if speech is unclear or off-target.`;
    try {
      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: [
          { type: "text", text: prompt },
          { type: "audio", mime_type: mimeType, data: cleanBase64 }
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              recognizedText: { type: "string" },
              clarityScore: { type: "integer" },
              phonemeScore: { type: "integer" },
              fluencyScore: { type: "integer" },
              stressScore: { type: "integer" },
              wpm: { type: "integer" },
              feedbackEn: { type: "string" },
              feedbackTurkish: { type: "string" },
              missedWords: { type: "array", items: { type: "string" } }
            },
            required: [
              "recognizedText",
              "clarityScore",
              "phonemeScore",
              "fluencyScore",
              "stressScore",
              "wpm",
              "feedbackEn",
              "feedbackTurkish",
              "missedWords"
            ]
          }
        },
        store: false
      });
      const rawOut = extractInteractionText(interaction);
      if (!rawOut) {
        sendError(res, 502, "EMPTY_ACOUSTIC_RESPONSE", "Acoustic evaluator returned empty output.", "Ses analizi bo\u015F yan\u0131t d\xF6nd\xFCrd\xFC.");
        return;
      }
      const parsed = JSON.parse(rawOut);
      const clamp = (n, def = 70) => typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : def;
      const result = {
        recognizedText: sanitizeText(parsed.recognizedText, 300) || "",
        clarityScore: clamp(parsed.clarityScore, 75),
        phonemeScore: clamp(parsed.phonemeScore, 75),
        fluencyScore: clamp(parsed.fluencyScore, 75),
        stressScore: clamp(parsed.stressScore, 75),
        wpm: typeof parsed.wpm === "number" && Number.isFinite(parsed.wpm) ? Math.max(20, Math.min(260, Math.round(parsed.wpm))) : 105,
        feedbackEn: sanitizeText(parsed.feedbackEn, 300) || "Keep practicing steady pacing.",
        feedbackTurkish: sanitizeText(parsed.feedbackTurkish, 300) || "Vurgular\u0131 netle\u015Ftirerek pratik yapmaya devam edin.",
        missedWords: Array.isArray(parsed.missedWords) ? parsed.missedWords.map((w) => sanitizeText(w, 60)).filter(Boolean).slice(0, 12) : [],
        assessmentMethod: "acoustic_provider",
        acousticAvailable: true
      };
      if (supabaseAdmin) {
        const ins006 = await supabaseAdmin.from("pronunciation_results").insert({
          user_id: auth.userId,
          target_text: targetText2,
          recognized_text: result.recognizedText,
          clarity_score: result.clarityScore,
          phoneme_score: result.phonemeScore,
          fluency_score: result.fluencyScore,
          stress_score: result.stressScore,
          wpm: result.wpm,
          assessment_method: "acoustic_provider",
          acoustic_provider_name: "gemini-audio-multimodal",
          feedback_en: result.feedbackEn,
          feedback_tr: result.feedbackTurkish,
          missed_words: result.missedWords
        });
        if (ins006.error && ins006.error.code === "PGRST204") {
          await supabaseAdmin.from("pronunciation_results").insert({
            user_id: auth.userId,
            target_text: targetText2,
            recognized_text: result.recognizedText,
            clarity_score: result.clarityScore,
            assessment_method: "acoustic_provider",
            acoustic_provider_name: "gemini-audio-multimodal",
            feedback_en: result.feedbackEn,
            feedback_tr: result.feedbackTurkish,
            missed_words: result.missedWords
          });
        }
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/ai/evaluate-pronunciation-audio] error:", err instanceof Error ? err.message : "unknown");
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);
function getUtcDateStr(date = /* @__PURE__ */ new Date()) {
  return date.toISOString().slice(0, 10);
}
function getYesterdayUtcStr() {
  const d = /* @__PURE__ */ new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
function sanitizeIdempotencyKey(raw, fallbackPrefix) {
  const clean = typeof raw === "string" ? raw.trim().replace(/[^a-zA-Z0-9:_-]/g, "").slice(0, 120) : "";
  return clean || `${fallbackPrefix}:${crypto.randomUUID()}`;
}
async function logLearningActivity(adminClient, params) {
  const { error } = await adminClient.from("learning_activity_logs").insert({
    user_id: params.userId,
    event_type: params.eventType,
    entity_slug: params.entitySlug || null,
    xp_awarded: Math.max(0, Math.round(params.xpAwarded || 0)),
    score: typeof params.score === "number" ? Math.max(0, Math.min(100, Math.round(params.score))) : null,
    idempotency_key: params.idempotencyKey || null,
    metadata: params.metadata || {}
  });
  if (error && error.code !== "PGRST205" && error.code !== "23505") {
    console.warn("[learning_activity_logs] warning:", error.code, error.message);
  }
}
async function awardXpServerSide(adminClient, params) {
  const amount = Math.max(0, Math.min(500, Math.round(params.xpAmount)));
  if (amount === 0) {
    const { data: p2 } = await adminClient.from("user_profiles").select("total_xp, daily_xp, daily_xp_date").eq("user_id", params.userId).maybeSingle();
    const today = getUtcDateStr();
    return {
      awarded: false,
      xpAwarded: 0,
      totalXp: p2?.total_xp || 0,
      dailyXp: p2 && p2.daily_xp_date === today ? p2.daily_xp || 0 : 0,
      ledgerUsed: false
    };
  }
  const rpcRes = await adminClient.rpc("award_xp_atomic", {
    p_user_id: params.userId,
    p_source_type: params.sourceType,
    p_source_id: params.sourceId,
    p_xp_amount: amount,
    p_idempotency_key: params.idempotencyKey,
    p_metadata: params.metadata || {}
  });
  if (!rpcRes.error && rpcRes.data && typeof rpcRes.data === "object") {
    const d = rpcRes.data;
    if (d.ok) {
      return {
        awarded: Boolean(d.awarded),
        xpAwarded: d.xpAwarded || 0,
        totalXp: d.totalXp || 0,
        dailyXp: d.dailyXp || 0,
        ledgerUsed: true
      };
    }
  }
  if (rpcRes.error?.code === "PGRST202") {
    const { data: profile } = await adminClient.from("user_profiles").select("total_xp").eq("user_id", params.userId).maybeSingle();
    const nextTotal = (profile?.total_xp || 0) + amount;
    await adminClient.from("user_profiles").update({ total_xp: nextTotal, last_synced_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("user_id", params.userId);
    return {
      awarded: true,
      xpAwarded: amount,
      totalXp: nextTotal,
      dailyXp: amount,
      ledgerUsed: false
    };
  }
  const { data: p } = await adminClient.from("user_profiles").select("total_xp").eq("user_id", params.userId).maybeSingle();
  return {
    awarded: false,
    xpAwarded: 0,
    totalXp: p?.total_xp || 0,
    dailyXp: 0,
    ledgerUsed: false
  };
}
async function touchDailyStreakServerSide(adminClient, userId) {
  const today = getUtcDateStr();
  const yesterday = getYesterdayUtcStr();
  const { data: cur } = await adminClient.from("daily_streaks").select("current_streak, longest_streak, last_active_date").eq("user_id", userId).maybeSingle();
  let nextStreak = cur?.current_streak || 0;
  let nextLongest = cur?.longest_streak || 0;
  if (cur?.last_active_date !== today) {
    nextStreak = cur?.last_active_date === yesterday ? nextStreak + 1 : 1;
    nextLongest = Math.max(nextLongest, nextStreak);
    await adminClient.from("daily_streaks").upsert(
      {
        user_id: userId,
        current_streak: nextStreak,
        longest_streak: nextLongest,
        last_active_date: today
      },
      { onConflict: "user_id" }
    );
  }
  return { currentStreak: nextStreak, longestStreak: nextLongest, lastActiveDate: today };
}
async function incrementDailyMissionsServerSide(adminClient, userId, deltas) {
  const today = getUtcDateStr();
  const { data: missionDefs } = await adminClient.from("daily_missions").select("id, code, mission_type, target_value, xp_reward");
  if (!missionDefs || missionDefs.length === 0) return { bonusXp: 0, newlyCompleted: [] };
  const { data: existingRows } = await adminClient.from("user_missions").select("id, mission_id, progress_value, completed").eq("user_id", userId).eq("mission_date", today);
  const existingByMission = new Map(
    (existingRows || []).map((r) => [r.mission_id, r])
  );
  let bonusXp = 0;
  const newlyCompleted = [];
  for (const m of missionDefs) {
    const delta = m.mission_type === "lesson" ? deltas.lesson || 0 : m.mission_type === "vocab" ? deltas.vocab || 0 : m.mission_type === "speaking" ? deltas.speaking || 0 : deltas.xp || 0;
    if (delta <= 0) continue;
    const prev = existingByMission.get(m.id);
    const nextProgress = (prev?.progress_value || 0) + delta;
    const wasCompleted = Boolean(prev?.completed);
    const nowCompleted = wasCompleted || nextProgress >= m.target_value;
    await adminClient.from("user_missions").upsert(
      {
        user_id: userId,
        mission_id: m.id,
        mission_date: today,
        progress_value: nextProgress,
        completed: nowCompleted
      },
      { onConflict: "user_id,mission_id,mission_date" }
    );
    if (!wasCompleted && nowCompleted) {
      newlyCompleted.push(m.code);
      const sourceKey = `${m.code}:${today}`;
      const award = await awardXpServerSide(adminClient, {
        userId,
        sourceType: "mission_complete",
        sourceId: sourceKey,
        xpAmount: Number(m.xp_reward) || 15,
        idempotencyKey: `mission:${userId}:${sourceKey}`,
        metadata: { code: m.code, date: today }
      });
      if (award.awarded) bonusXp += award.xpAwarded;
      await logLearningActivity(adminClient, {
        userId,
        eventType: "mission_completed",
        entitySlug: m.code,
        xpAwarded: award.xpAwarded,
        idempotencyKey: `act:mission:${sourceKey}`
      });
    }
  }
  return { bonusXp, newlyCompleted };
}
async function evaluateAndAwardAchievementsServerSide(adminClient, userId) {
  const [achDefsRes, earnedRes, completedLessonsRes, reviewSumRes, speakingCountRes, streakRes, profileRes] = await Promise.all([
    adminClient.from("achievements").select("id, code, xp_bonus"),
    adminClient.from("user_achievements").select("achievement_id").eq("user_id", userId),
    adminClient.from("user_progress").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("status", "completed"),
    adminClient.from("review_schedule").select("exposure_count").eq("user_id", userId),
    adminClient.from("speaking_sessions").select("id", { count: "exact", head: true }).eq("user_id", userId),
    adminClient.from("daily_streaks").select("current_streak").eq("user_id", userId).maybeSingle(),
    adminClient.from("user_profiles").select("total_xp").eq("user_id", userId).maybeSingle()
  ]);
  const defs = achDefsRes.data || [];
  if (defs.length === 0) return { newlyEarned: [], bonusXp: 0 };
  const alreadySet = new Set((earnedRes.data || []).map((r) => r.achievement_id));
  const completedLessons = completedLessonsRes.count || 0;
  const totalExposures = (reviewSumRes.data || []).reduce((acc, r) => acc + (r.exposure_count || 0), 0);
  const speakingSessions = speakingCountRes.count || 0;
  const currentStreak = streakRes.data?.current_streak || 0;
  const totalXp = profileRes.data?.total_xp || 0;
  const eligibleCodes = /* @__PURE__ */ new Set();
  if (completedLessons >= 1) eligibleCodes.add("ach_first_lesson");
  if (completedLessons >= 3) eligibleCodes.add("ach_unit_master");
  if (totalExposures >= 10) eligibleCodes.add("ach_word_collector");
  if (speakingSessions >= 1) eligibleCodes.add("ach_first_speak");
  if (currentStreak >= 3) eligibleCodes.add("ach_streak_3");
  if (totalXp >= 250) eligibleCodes.add("ach_xp_250");
  const newlyEarned = [];
  let bonusXp = 0;
  for (const def of defs) {
    if (!eligibleCodes.has(def.code) || alreadySet.has(def.id)) continue;
    const { error: insErr } = await adminClient.from("user_achievements").upsert(
      { user_id: userId, achievement_id: def.id },
      { onConflict: "user_id,achievement_id", ignoreDuplicates: true }
    );
    if (!insErr) {
      newlyEarned.push(def.code);
      const award = await awardXpServerSide(adminClient, {
        userId,
        sourceType: "achievement_bonus",
        sourceId: def.code,
        xpAmount: Number(def.xp_bonus) || 0,
        idempotencyKey: `ach:${userId}:${def.code}`,
        metadata: { code: def.code }
      });
      if (award.awarded) bonusXp += award.xpAwarded;
      await logLearningActivity(adminClient, {
        userId,
        eventType: "achievement_earned",
        entitySlug: def.code,
        xpAwarded: award.xpAwarded,
        idempotencyKey: `act:ach:${def.code}`
      });
    }
  }
  return { newlyEarned, bonusXp };
}
async function buildAuthoritativeLearningState(adminClient, userId) {
  const today = getUtcDateStr();
  const [
    profileRes,
    userRes,
    streakRes,
    progressRes,
    reviewRes,
    preA1ReviewRes,
    missionDefsRes,
    userMissionsRes,
    earnedAchRes,
    parentalRes,
    speakingRes,
    unitsRes,
    lessonsRes,
    xpLedgerProbe,
    activityRes
  ] = await Promise.all([
    adminClient.from("user_profiles").select("*").eq("user_id", userId).maybeSingle(),
    adminClient.from("users").select("email, role, account_status").eq("id", userId).maybeSingle(),
    adminClient.from("daily_streaks").select("*").eq("user_id", userId).maybeSingle(),
    adminClient.from("user_progress").select("lesson_id, status, best_score, attempts, completed_at, lessons(slug, unit_id)").eq("user_id", userId),
    adminClient.from("review_schedule").select("vocabulary_id, interval_days, ease_factor, exposure_count, correct_count, incorrect_count, avg_response_ms, retention_score, last_reviewed_at, next_review_at, vocabulary(slug)").eq("user_id", userId),
    adminClient.from("pre_a1_review_schedule").select("vocab_slug, interval_days, ease_factor, exposure_count, correct_count, incorrect_count, avg_response_ms, retention_score, last_reviewed_at, next_review_at").eq("user_id", userId),
    adminClient.from("daily_missions").select("id, code, title_en, title_tr, target_value, xp_reward, mission_type"),
    adminClient.from("user_missions").select("mission_id, progress_value, completed, mission_date").eq("user_id", userId).eq("mission_date", today),
    adminClient.from("user_achievements").select("earned_at, achievements(code)").eq("user_id", userId),
    adminClient.from("parental_controls").select("*").eq("user_id", userId).maybeSingle(),
    adminClient.from("speaking_sessions").select("id, teacher_id, mode, scenario_slug, summary_en, summary_tr, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(20),
    adminClient.from("units").select("id, slug"),
    adminClient.from("lessons").select("id, slug, unit_id"),
    adminClient.from("xp_events").select("id").limit(1),
    adminClient.from("learning_activity_logs").select("event_type, entity_slug, xp_awarded, score, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(20)
  ]);
  const lessonProgress = {};
  const completedLessonIds = /* @__PURE__ */ new Set();
  for (const r of progressRes.data || []) {
    const lObj = Array.isArray(r.lessons) ? r.lessons[0] : r.lessons;
    const slug = lObj?.slug;
    if (slug) {
      lessonProgress[slug] = {
        lessonId: slug,
        status: r.status,
        bestScore: r.best_score || 0,
        attempts: r.attempts || 0,
        completedAt: r.completed_at
      };
    }
    if (r.status === "completed") completedLessonIds.add(r.lesson_id);
  }
  const allLessons = lessonsRes.data || [];
  const lessonsByUnit = /* @__PURE__ */ new Map();
  for (const l of allLessons) {
    const arr = lessonsByUnit.get(l.unit_id) || [];
    arr.push(l.id);
    lessonsByUnit.set(l.unit_id, arr);
  }
  const completedUnits = [];
  for (const u of unitsRes.data || []) {
    const uLessons = lessonsByUnit.get(u.id) || [];
    if (uLessons.length > 0 && uLessons.every((lid) => completedLessonIds.has(lid))) {
      if (u.slug) completedUnits.push(u.slug);
    }
  }
  const reviewSchedule = {};
  let totalWordsReviewed = 0;
  for (const r of reviewRes.data || []) {
    const vObj = Array.isArray(r.vocabulary) ? r.vocabulary[0] : r.vocabulary;
    const slug = vObj?.slug;
    totalWordsReviewed += r.exposure_count || 0;
    if (slug) {
      reviewSchedule[slug] = {
        vocabId: slug,
        intervalDays: r.interval_days === 1 || r.interval_days === 3 || r.interval_days === 7 || r.interval_days === 14 || r.interval_days === 30 ? r.interval_days : 0,
        easeFactor: Number(r.ease_factor) || 2.5,
        exposures: r.exposure_count || 0,
        correctCount: r.correct_count || 0,
        incorrectCount: r.incorrect_count || 0,
        avgResponseMs: r.avg_response_ms || 0,
        retentionScore: Number(r.retention_score) || 0,
        lastReviewedAt: r.last_reviewed_at || (/* @__PURE__ */ new Date()).toISOString(),
        nextReviewAt: r.next_review_at || (/* @__PURE__ */ new Date()).toISOString()
      };
    }
  }
  for (const r of preA1ReviewRes.data || []) {
    totalWordsReviewed += r.exposure_count || 0;
    reviewSchedule[r.vocab_slug] = {
      vocabId: r.vocab_slug,
      intervalDays: r.interval_days,
      easeFactor: Number(r.ease_factor) || 2.5,
      exposures: r.exposure_count || 0,
      correctCount: r.correct_count || 0,
      incorrectCount: r.incorrect_count || 0,
      avgResponseMs: r.avg_response_ms || 0,
      retentionScore: Number(r.retention_score) || 0,
      lastReviewedAt: r.last_reviewed_at,
      nextReviewAt: r.next_review_at || (/* @__PURE__ */ new Date()).toISOString()
    };
  }
  const missionProgressMap = new Map(
    (userMissionsRes.data || []).map((m) => [m.mission_id, m])
  );
  const missions = (missionDefsRes.data || []).map((m) => {
    const up = missionProgressMap.get(m.id);
    return {
      code: m.code,
      titleEn: m.title_en,
      titleTr: m.title_tr,
      missionType: m.mission_type,
      target: Number(m.target_value) || 1,
      xpReward: Number(m.xp_reward) || 15,
      progress: up?.progress_value || 0,
      completed: Boolean(up?.completed)
    };
  });
  const earnedAchievements = (earnedAchRes.data || []).map((r) => {
    const aObj = Array.isArray(r.achievements) ? r.achievements[0] : r.achievements;
    return aObj?.code;
  }).filter((c) => Boolean(c));
  const p = profileRes.data;
  const dailyXpVal = p && typeof p.daily_xp === "number" && p.daily_xp_date === today ? p.daily_xp : missions.find((m) => m.missionType === "xp")?.progress || 0;
  return {
    userId,
    email: userRes.data?.email || null,
    role: userRes.data?.role || "learner",
    profile: p ? {
      name: p.display_name,
      ageGroup: p.age_group,
      uiLang: p.ui_language,
      currentLevel: p.current_cefr_level,
      goal: p.learning_goal,
      dailyGoalXp: p.daily_goal_xp,
      preferredTeacher: p.preferred_teacher,
      supportTurkish: p.support_turkish ?? true,
      onboardingCompleted: Boolean(p.onboarding_completed),
      placementScore: p.placement_score ?? null,
      weakAreas: Array.isArray(p.weak_areas) ? p.weak_areas : [],
      savedWords: Array.isArray(p.saved_words) ? p.saved_words : [],
      hearts: p.hearts ?? 5
    } : null,
    parentalControls: parentalRes.data ? {
      parentEmail: parentalRes.data.parent_email || "",
      consentVerified: Boolean(parentalRes.data.consent_verified && parentalRes.data.parent_consent_declaration_at && parentalRes.data.parent_consent_declaration_version),
      dailyScreenLimitMinutes: parentalRes.data.daily_screen_limit_minutes ?? 30,
      hidePublicLeaderboards: Boolean(parentalRes.data.hide_public_leaderboards),
      disableExternalMessaging: Boolean(parentalRes.data.disable_external_messaging),
      audioStorageOptIn: Boolean(parentalRes.data.audio_storage_opt_in)
    } : null,
    totalXp: p?.total_xp || 0,
    dailyXp: dailyXpVal,
    currentStreak: streakRes.data?.current_streak || 0,
    longestStreak: streakRes.data?.longest_streak || 0,
    lastActiveDate: streakRes.data?.last_active_date || today,
    lessonProgress,
    completedLessonsCount: completedLessonIds.size,
    completedUnits,
    totalCurriculumLessons: allLessons.length,
    completionPercent: allLessons.length > 0 ? Math.round(completedLessonIds.size / allLessons.length * 100) : 0,
    reviewSchedule,
    totalWordsReviewed,
    missions,
    earnedAchievements,
    speakingSessionsCount: (speakingRes.data || []).length,
    recentActivities: activityRes.error ? [] : activityRes.data || [],
    xpLedgerReady: !xpLedgerProbe.error,
    curriculumSeeded: allLessons.length > 0
  };
}
app.get("/api/learning/state", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  try {
    const snapshot = await buildAuthoritativeLearningState(adminClient, req.auth.userId);
    res.json({ ok: true, state: snapshot });
  } catch (err) {
    sendError(
      res,
      500,
      "LEARNING_STATE_ERROR",
      err instanceof Error ? err.message : "Could not load learning state.",
      "\xD6\u011Frenme verileri Supabase veritaban\u0131ndan y\xFCklenemedi."
    );
  }
});
app.post("/api/learning/lesson-start", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  const lessonSlug = sanitizeText(req.body?.lessonId, 80);
  const idempotencyKey = sanitizeIdempotencyKey(req.body?.idempotencyKey, `start:${lessonSlug}`);
  if (!lessonSlug) {
    sendError(res, 400, "INVALID_LESSON", "lessonId is required.", "Ders kimli\u011Fi gereklidir.");
    return;
  }
  const { data: lessonRow } = await adminClient.from("lessons").select("id, slug").eq("slug", lessonSlug).maybeSingle();
  await logLearningActivity(adminClient, {
    userId: auth.userId,
    eventType: "lesson_started",
    entitySlug: lessonSlug,
    idempotencyKey
  });
  if (!lessonRow?.id) {
    res.json({
      ok: true,
      persisted: false,
      reason: "CURRICULUM_NOT_SEEDED",
      messageTr: "M\xFCfredat hen\xFCz veritaban\u0131na y\xFCklenmedi (004); ders ba\u015Flang\u0131c\u0131 yerel kuyru\u011Fa al\u0131nd\u0131."
    });
    return;
  }
  const { data: existing } = await adminClient.from("user_progress").select("id, status, best_score, attempts").eq("user_id", auth.userId).eq("lesson_id", lessonRow.id).maybeSingle();
  if (!existing) {
    await adminClient.from("user_progress").insert({
      user_id: auth.userId,
      lesson_id: lessonRow.id,
      status: "in_progress",
      best_score: 0,
      attempts: 0
    });
  }
  res.json({ ok: true, persisted: true, lessonId: lessonSlug, status: existing?.status || "in_progress" });
});
app.post("/api/learning/answer", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  const lessonSlug = sanitizeText(req.body?.lessonId, 80);
  const exerciseSlug = sanitizeText(req.body?.exerciseId, 80);
  const exerciseOrder = Math.max(1, Number(req.body?.exerciseOrder) || 1);
  const submittedAnswer = sanitizeText(req.body?.submittedAnswer, 500);
  const isCorrect = Boolean(req.body?.isCorrect);
  const responseTimeMs = Math.max(0, Math.min(6e5, Math.round(Number(req.body?.responseTimeMs) || 0)));
  const idempotencyKey = sanitizeIdempotencyKey(req.body?.idempotencyKey, `ans:${exerciseSlug}`);
  if (!lessonSlug || !exerciseSlug) {
    sendError(res, 400, "INVALID_ANSWER", "lessonId and exerciseId are required.", "Ders ve soru kimli\u011Fi gereklidir.");
    return;
  }
  let exerciseUuid = null;
  const { data: lessonRow } = await adminClient.from("lessons").select("id").eq("slug", lessonSlug).maybeSingle();
  if (lessonRow?.id) {
    const { data: exRow } = await adminClient.from("exercises").select("id").eq("lesson_id", lessonRow.id).eq("exercise_order", exerciseOrder).maybeSingle();
    exerciseUuid = exRow?.id || null;
  }
  await logLearningActivity(adminClient, {
    userId: auth.userId,
    eventType: "exercise_answered",
    entitySlug: exerciseSlug,
    score: isCorrect ? 100 : 0,
    idempotencyKey,
    metadata: { lessonSlug, isCorrect, responseTimeMs }
  });
  if (!exerciseUuid) {
    res.json({
      ok: true,
      persisted: false,
      reason: "CURRICULUM_NOT_SEEDED"
    });
    return;
  }
  const insertWithIdem = await adminClient.from("user_answers").insert({
    user_id: auth.userId,
    exercise_id: exerciseUuid,
    exercise_slug: exerciseSlug,
    submitted_answer: submittedAnswer || (isCorrect ? "[correct]" : "[incorrect]"),
    is_correct: isCorrect,
    response_time_ms: responseTimeMs,
    idempotency_key: idempotencyKey
  });
  if (insertWithIdem.error && insertWithIdem.error.code === "PGRST204") {
    await adminClient.from("user_answers").insert({
      user_id: auth.userId,
      exercise_id: exerciseUuid,
      submitted_answer: submittedAnswer || (isCorrect ? "[correct]" : "[incorrect]"),
      is_correct: isCorrect,
      response_time_ms: responseTimeMs
    });
  } else if (insertWithIdem.error && insertWithIdem.error.code !== "23505") {
    sendError(res, 500, "ANSWER_SAVE_FAILED", insertWithIdem.error.message, "Cevap kaydedilemedi.");
    return;
  }
  res.json({ ok: true, persisted: true, isCorrect });
});
app.post("/api/learning/lesson-complete", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  const lessonSlug = sanitizeText(req.body?.lessonId, 80);
  const rawScore = Number(req.body?.score);
  const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : 0;
  const vocabSlugs = Array.isArray(req.body?.vocabIds) ? req.body.vocabIds.map((v) => sanitizeText(v, 80)).filter(Boolean).slice(0, 30) : [];
  const idempotencyKey = sanitizeIdempotencyKey(req.body?.idempotencyKey, `complete:${lessonSlug}`);
  if (!lessonSlug) {
    sendError(res, 400, "INVALID_LESSON", "lessonId is required.", "Ders kimli\u011Fi gereklidir.");
    return;
  }
  const { data: lessonRow } = await adminClient.from("lessons").select("id, slug, unit_id, xp_reward").eq("slug", lessonSlug).maybeSingle();
  if (!lessonRow?.id) {
    res.json({
      ok: true,
      persisted: false,
      alreadyAwarded: false,
      xpAwarded: 0,
      reason: "CURRICULUM_NOT_SEEDED",
      messageTr: "M\xFCfredat veritaban\u0131na y\xFCklenmedi\u011Fi i\xE7in ders kayd\u0131 olu\u015Fturulamad\u0131. Admin panelinden 003+004 m\xFCfredat\u0131n\u0131 y\xFCkleyin."
    });
    return;
  }
  const { data: existingProg } = await adminClient.from("user_progress").select("id, status, best_score, attempts, completed_at").eq("user_id", auth.userId).eq("lesson_id", lessonRow.id).maybeSingle();
  const alreadyCompleted = existingProg?.status === "completed";
  const nextBestScore = Math.max(existingProg?.best_score || 0, score);
  const nextAttempts = (existingProg?.attempts || 0) + 1;
  const { error: progressSaveError } = await adminClient.from("user_progress").upsert(
    {
      user_id: auth.userId,
      lesson_id: lessonRow.id,
      status: "completed",
      best_score: nextBestScore,
      attempts: nextAttempts,
      completed_at: existingProg?.completed_at || (/* @__PURE__ */ new Date()).toISOString()
    },
    { onConflict: "user_id,lesson_id" }
  );
  if (progressSaveError) {
    console.error("[learning/lesson-complete] progress upsert failed", {
      userId: auth.userId,
      lessonSlug,
      code: progressSaveError.code,
      message: progressSaveError.message
    });
    sendError(
      res,
      500,
      "PROGRESS_SAVE_FAILED",
      "Unable to persist lesson progress.",
      "Ders ilerlemesi kaydedilemedi. Ba\u011Flant\u0131n\u0131z\u0131 kontrol edip yeniden deneyin."
    );
    return;
  }
  let xpAwarded = 0;
  let alreadyAwarded = alreadyCompleted;
  if (!alreadyCompleted) {
    const serverLessonXp = Math.max(10, Math.round((Number(lessonRow.xp_reward) || 20) * (score / 100)));
    const award = await awardXpServerSide(adminClient, {
      userId: auth.userId,
      sourceType: "lesson_complete",
      sourceId: lessonSlug,
      xpAmount: serverLessonXp,
      idempotencyKey: `lesson:${auth.userId}:${lessonSlug}`,
      metadata: { lessonSlug, score }
    });
    xpAwarded = award.xpAwarded;
    alreadyAwarded = !award.awarded;
    if (award.awarded) {
      await touchDailyStreakServerSide(adminClient, auth.userId);
      const missionRes = await incrementDailyMissionsServerSide(adminClient, auth.userId, {
        lesson: 1,
        xp: award.xpAwarded
      });
      xpAwarded += missionRes.bonusXp;
      await logLearningActivity(adminClient, {
        userId: auth.userId,
        eventType: "lesson_completed",
        entitySlug: lessonSlug,
        xpAwarded: award.xpAwarded,
        score,
        idempotencyKey
      });
    }
  }
  if (vocabSlugs.length > 0) {
    const { data: vocabRows } = await adminClient.from("vocabulary").select("id, slug").in("slug", vocabSlugs);
    if (vocabRows && vocabRows.length > 0) {
      const { data: existingReviews } = await adminClient.from("review_schedule").select("vocabulary_id").eq("user_id", auth.userId).in("vocabulary_id", vocabRows.map((v) => v.id));
      const existingSet = new Set((existingReviews || []).map((r) => r.vocabulary_id));
      const toInsert = vocabRows.filter((v) => !existingSet.has(v.id)).map((v) => ({
        user_id: auth.userId,
        vocabulary_id: v.id,
        interval_days: score >= 70 ? 1 : 0,
        ease_factor: 2.5,
        exposure_count: 1,
        correct_count: score >= 70 ? 1 : 0,
        incorrect_count: score >= 70 ? 0 : 1,
        retention_score: score >= 70 ? 70 : 30,
        last_reviewed_at: (/* @__PURE__ */ new Date()).toISOString(),
        next_review_at: new Date(Date.now() + (score >= 70 ? 864e5 : 0)).toISOString()
      }));
      if (toInsert.length > 0) {
        await adminClient.from("review_schedule").insert(toInsert);
      }
    }
  }
  const { data: unitLessons } = await adminClient.from("lessons").select("id").eq("unit_id", lessonRow.unit_id);
  const { data: doneInUnit } = await adminClient.from("user_progress").select("lesson_id").eq("user_id", auth.userId).eq("status", "completed").in("lesson_id", (unitLessons || []).map((l) => l.id));
  if (unitLessons && unitLessons.length > 0 && (doneInUnit || []).length >= unitLessons.length) {
    const { data: uRow } = await adminClient.from("units").select("slug").eq("id", lessonRow.unit_id).maybeSingle();
    await logLearningActivity(adminClient, {
      userId: auth.userId,
      eventType: "unit_completed",
      entitySlug: uRow?.slug || String(lessonRow.unit_id),
      idempotencyKey: `unit:${auth.userId}:${lessonRow.unit_id}`
    });
  }
  const achRes = await evaluateAndAwardAchievementsServerSide(adminClient, auth.userId);
  xpAwarded += achRes.bonusXp;
  const snapshot = await buildAuthoritativeLearningState(adminClient, auth.userId);
  res.json({
    ok: true,
    persisted: true,
    alreadyAwarded,
    xpAwarded,
    state: snapshot
  });
});
app.post("/api/learning/vocab-review", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  const vocabSlug = sanitizeText(req.body?.vocabId, 80);
  const rating = req.body?.rating === "again" || req.body?.rating === "hard" || req.body?.rating === "easy" ? req.body.rating : "good";
  const responseMs = Math.max(0, Math.min(12e4, Math.round(Number(req.body?.responseMs) || 0)));
  const idempotencyKey = sanitizeIdempotencyKey(req.body?.idempotencyKey, `rev:${vocabSlug}`);
  if (!vocabSlug) {
    sendError(res, 400, "INVALID_VOCAB", "vocabId is required.", "Kelime kimli\u011Fi gereklidir.");
    return;
  }
  const { data: vocabRow } = await adminClient.from("vocabulary").select("id, slug").eq("slug", vocabSlug).maybeSingle();
  const isPreA1Editorial = !vocabRow?.id && /^v_kids_[a-z0-9_]+$/.test(vocabSlug);
  if (!vocabRow?.id && !isPreA1Editorial) {
    res.json({ ok: true, persisted: false, reason: "CURRICULUM_NOT_SEEDED" });
    return;
  }
  if (isPreA1Editorial) {
    const { data: appliedReview, error: applyError } = await adminClient.rpc("apply_pre_a1_vocab_review", {
      p_user_id: auth.userId,
      p_vocab_slug: vocabSlug,
      p_idempotency_key: idempotencyKey,
      p_rating: rating,
      p_response_ms: responseMs
    });
    if (applyError || !appliedReview?.length) {
      console.error("[learning/vocab-review] atomic Pre-A1 review failed", {
        userId: auth.userId,
        vocabSlug,
        code: applyError?.code,
        message: applyError?.message
      });
      sendError(res, 500, "REVIEW_SAVE_FAILED", "Unable to persist vocabulary review.", "Kelime tekrar kayd\u0131 kaydedilemedi.");
      return;
    }
    const duplicate = Boolean(appliedReview[0].duplicate);
    const award2 = duplicate ? { xpAwarded: 0 } : await awardXpServerSide(adminClient, {
      userId: auth.userId,
      sourceType: "vocab_review",
      sourceId: `${vocabSlug}:${getUtcDateStr()}`,
      xpAmount: 5,
      idempotencyKey,
      metadata: { vocabSlug, rating }
    });
    if (!duplicate) {
      await touchDailyStreakServerSide(adminClient, auth.userId);
      await incrementDailyMissionsServerSide(adminClient, auth.userId, {
        vocab: 1,
        xp: award2.xpAwarded
      });
      await logLearningActivity(adminClient, {
        userId: auth.userId,
        eventType: "vocab_reviewed",
        entitySlug: vocabSlug,
        xpAwarded: award2.xpAwarded,
        idempotencyKey: `act:${idempotencyKey}`
      });
      await evaluateAndAwardAchievementsServerSide(adminClient, auth.userId);
    }
    const snapshot2 = await buildAuthoritativeLearningState(adminClient, auth.userId);
    res.json({ ok: true, persisted: true, duplicate, xpAwarded: award2.xpAwarded, state: snapshot2 });
    return;
  }
  const { data: prev } = isPreA1Editorial ? await adminClient.from("pre_a1_review_schedule").select("*").eq("user_id", auth.userId).eq("vocab_slug", vocabSlug).maybeSingle() : await adminClient.from("review_schedule").select("*").eq("user_id", auth.userId).eq("vocabulary_id", vocabRow.id).maybeSingle();
  if (isPreA1Editorial && prev?.last_idempotency_key === idempotencyKey) {
    const snapshot2 = await buildAuthoritativeLearningState(adminClient, auth.userId);
    res.json({ ok: true, persisted: true, duplicate: true, xpAwarded: 0, state: snapshot2 });
    return;
  }
  const ladder = [0, 1, 3, 7, 14, 30];
  const prevIdx = Math.max(0, ladder.indexOf(prev?.interval_days || 0));
  const nextInterval = rating === "again" ? 0 : rating === "hard" ? ladder[Math.min(ladder.length - 1, Math.max(1, prevIdx))] : rating === "easy" ? ladder[Math.min(ladder.length - 1, prevIdx + 2)] : ladder[Math.min(ladder.length - 1, prevIdx + 1)];
  const easeDelta = rating === "again" ? -0.2 : rating === "hard" ? -0.05 : rating === "easy" ? 0.15 : 0.05;
  const nextEase = Number(Math.max(1.3, Math.min(3, (Number(prev?.ease_factor) || 2.5) + easeDelta)).toFixed(2));
  const isOk = rating !== "again";
  const exposures = (prev?.exposure_count || 0) + 1;
  const correctCount = (prev?.correct_count || 0) + (isOk ? 1 : 0);
  const incorrectCount = (prev?.incorrect_count || 0) + (isOk ? 0 : 1);
  const avgMs = prev?.avg_response_ms ? Math.round((prev.avg_response_ms + responseMs) / 2) : responseMs;
  const retention = Math.round(correctCount / exposures * 100);
  const reviewPayload = {
    user_id: auth.userId,
    interval_days: nextInterval,
    ease_factor: nextEase,
    exposure_count: exposures,
    correct_count: correctCount,
    incorrect_count: incorrectCount,
    avg_response_ms: avgMs,
    retention_score: retention,
    last_reviewed_at: (/* @__PURE__ */ new Date()).toISOString(),
    next_review_at: new Date(Date.now() + nextInterval * 864e5).toISOString(),
    ...isPreA1Editorial ? { last_idempotency_key: idempotencyKey } : {}
  };
  const reviewSave = isPreA1Editorial ? await adminClient.from("pre_a1_review_schedule").upsert(
    { ...reviewPayload, vocab_slug: vocabSlug },
    { onConflict: "user_id,vocab_slug" }
  ) : await adminClient.from("review_schedule").upsert(
    { ...reviewPayload, vocabulary_id: vocabRow.id },
    { onConflict: "user_id,vocabulary_id" }
  );
  if (reviewSave.error) {
    console.error("[learning/vocab-review] review schedule upsert failed", {
      userId: auth.userId,
      vocabSlug,
      code: reviewSave.error.code,
      message: reviewSave.error.message
    });
    sendError(res, 500, "REVIEW_SAVE_FAILED", "Unable to persist vocabulary review.", "Kelime tekrar kayd\u0131 kaydedilemedi.");
    return;
  }
  const award = await awardXpServerSide(adminClient, {
    userId: auth.userId,
    sourceType: "vocab_review",
    sourceId: `${vocabSlug}:${getUtcDateStr()}`,
    xpAmount: 5,
    idempotencyKey,
    metadata: { vocabSlug, rating }
  });
  await touchDailyStreakServerSide(adminClient, auth.userId);
  await incrementDailyMissionsServerSide(adminClient, auth.userId, {
    vocab: 1,
    xp: award.xpAwarded
  });
  await logLearningActivity(adminClient, {
    userId: auth.userId,
    eventType: "vocab_reviewed",
    entitySlug: vocabSlug,
    xpAwarded: award.xpAwarded,
    idempotencyKey: `act:${idempotencyKey}`
  });
  await evaluateAndAwardAchievementsServerSide(adminClient, auth.userId);
  const snapshot = await buildAuthoritativeLearningState(adminClient, auth.userId);
  res.json({ ok: true, persisted: true, xpAwarded: award.xpAwarded, state: snapshot });
});
app.post("/api/learning/speaking-turn", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  const idempotencyKey = sanitizeIdempotencyKey(req.body?.idempotencyKey, "speak");
  const scenarioSlug = sanitizeText(req.body?.scenarioId, 80) || "free_talk";
  const award = await awardXpServerSide(adminClient, {
    userId: auth.userId,
    sourceType: "speaking_turn",
    sourceId: `${scenarioSlug}:${idempotencyKey}`,
    xpAmount: 10,
    idempotencyKey,
    metadata: { scenarioSlug }
  });
  await touchDailyStreakServerSide(adminClient, auth.userId);
  await incrementDailyMissionsServerSide(adminClient, auth.userId, {
    speaking: 1,
    xp: award.xpAwarded
  });
  await logLearningActivity(adminClient, {
    userId: auth.userId,
    eventType: "speaking_completed",
    entitySlug: scenarioSlug,
    xpAwarded: award.xpAwarded,
    idempotencyKey: `act:${idempotencyKey}`
  });
  await evaluateAndAwardAchievementsServerSide(adminClient, auth.userId);
  const snapshot = await buildAuthoritativeLearningState(adminClient, auth.userId);
  res.json({ ok: true, persisted: true, xpAwarded: award.xpAwarded, state: snapshot });
});
app.get("/api/admin/status", async (_req, res) => {
  if (!SUPABASE_CONFIGURED || !supabaseAdmin) {
    res.json({
      supabaseConfigured: SUPABASE_CONFIGURED,
      serviceRoleConfigured: SERVICE_ROLE_CONFIGURED,
      hasActiveSuperAdmin: false,
      initialSuperAdminEmail: INITIAL_SUPER_ADMIN_EMAIL,
      bootstrapAllowed: false,
      connectionOk: false,
      error: !SUPABASE_CONFIGURED ? "VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY eksik" : "SUPABASE_SERVICE_ROLE_KEY eksik"
    });
    return;
  }
  try {
    const { count, error } = await supabaseAdmin.from("users").select("id", { count: "exact", head: true }).eq("role", "admin").eq("account_status", "active");
    if (error) {
      res.json({
        supabaseConfigured: true,
        serviceRoleConfigured: true,
        hasActiveSuperAdmin: false,
        initialSuperAdminEmail: INITIAL_SUPER_ADMIN_EMAIL,
        bootstrapAllowed: false,
        connectionOk: false,
        error: error.message
      });
      return;
    }
    const adminCount = count || 0;
    res.json({
      supabaseConfigured: true,
      serviceRoleConfigured: true,
      hasActiveSuperAdmin: adminCount > 0,
      initialSuperAdminEmail: INITIAL_SUPER_ADMIN_EMAIL,
      bootstrapAllowed: adminCount === 0,
      connectionOk: true
    });
  } catch (err) {
    res.json({
      supabaseConfigured: true,
      serviceRoleConfigured: true,
      hasActiveSuperAdmin: false,
      initialSuperAdminEmail: INITIAL_SUPER_ADMIN_EMAIL,
      bootstrapAllowed: false,
      connectionOk: false,
      error: err instanceof Error ? err.message : "Supabase connection error"
    });
  }
});
app.post("/api/admin/test-connection", requireAuth, requireRole(["admin"]), async (_req, res) => {
  const missingKeys = [];
  if (!SUPABASE_URL) missingKeys.push("VITE_SUPABASE_URL / SUPABASE_URL");
  if (!SUPABASE_ANON_KEY) missingKeys.push("VITE_SUPABASE_ANON_KEY / SUPABASE_ANON_KEY");
  if (!SUPABASE_SERVICE_ROLE_KEY) missingKeys.push("SUPABASE_SERVICE_ROLE_KEY");
  const probeUrl = SUPABASE_URL || `https://${SUPABASE_PROJECT_ID}.supabase.co`;
  let reachable = false;
  let httpStatus = 0;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5e3);
    const headers = SUPABASE_ANON_KEY ? { apikey: SUPABASE_ANON_KEY } : {};
    const healthRes = await fetch(`${probeUrl}/auth/v1/health`, { headers, signal: controller.signal });
    clearTimeout(timer);
    httpStatus = healthRes.status;
    reachable = healthRes.status > 0;
  } catch {
    reachable = false;
  }
  const tablesChecked = {};
  const migration006TablesChecked = {};
  if (supabaseAdmin) {
    const coreTables = [
      "users",
      "user_profiles",
      "courses",
      "units",
      "lessons",
      "exercises",
      "vocabulary",
      "admin_audit_logs",
      "parent_child_links"
    ];
    const m006Tables = [
      ["billing_events", "id"],
      ["tts_audio_cache", "cache_key"],
      ["referral_codes", "user_id"],
      ["referral_redemptions", "id"],
      ["classrooms", "id"],
      ["classroom_members", "id"],
      ["classroom_assignments", "id"],
      ["product_events", "id"]
    ];
    await Promise.all([
      ...coreTables.map(async (tbl) => {
        const { error, status } = await supabaseAdmin.from(tbl).select("id").limit(1);
        tablesChecked[tbl] = !error && status >= 200 && status < 300;
      }),
      ...m006Tables.map(async ([tbl, col]) => {
        const { error, status } = await supabaseAdmin.from(tbl).select(col).limit(1);
        migration006TablesChecked[tbl] = !error && status >= 200 && status < 300;
      })
    ]);
  }
  const allTablesOk = Object.keys(tablesChecked).length > 0 && Object.values(tablesChecked).every(Boolean);
  res.json({
    ok: reachable && missingKeys.length === 0 && allTablesOk,
    reachable,
    httpStatus,
    supabaseConfigured: SUPABASE_CONFIGURED,
    serviceRoleConfigured: SERVICE_ROLE_CONFIGURED,
    tablesChecked: Object.keys(tablesChecked).length > 0 ? tablesChecked : void 0,
    migration006TablesChecked: Object.keys(migration006TablesChecked).length > 0 ? migration006TablesChecked : void 0,
    missingKeys,
    messageTr: missingKeys.length > 0 ? `Supabase sunucusu eri\u015Filebilir (HTTP ${httpStatus || "\u2014"}), ancak ortam anahtarlar\u0131 eksik: ${missingKeys.join(", ")}.` : allTablesOk ? "Supabase Auth, Service Role ve t\xFCm \xE7ekirdek tablolar do\u011Fruland\u0131." : "Supabase eri\u015Fildi ancak baz\u0131 tablolar/migrationlar eksik g\xF6r\xFCn\xFCyor (001, 002, 003 migration dosyalar\u0131n\u0131 \xE7al\u0131\u015Ft\u0131r\u0131n).",
    messageEn: missingKeys.length > 0 ? `Supabase host reachable (HTTP ${httpStatus || "\u2014"}), missing keys: ${missingKeys.join(", ")}.` : allTablesOk ? "Supabase Auth, Service Role, and core tables verified." : "Supabase connected, but some tables/migrations are missing (apply 001, 002, 003)."
  });
});
app.post("/api/admin/bootstrap", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  if (auth.authMode !== "supabase") {
    sendError(res, 403, "SUPABASE_AUTH_REQUIRED", "Verified Supabase Auth is required.", "Do\u011Frulanm\u0131\u015F Supabase oturumu gereklidir.");
    return;
  }
  if (auth.email.toLowerCase() !== INITIAL_SUPER_ADMIN_EMAIL) {
    sendError(
      res,
      403,
      "NOT_INITIAL_ADMIN_EMAIL",
      "Only the configured initial super admin email can perform first-run setup.",
      "\u0130lk kurulum i\u015Flemini yaln\u0131zca tan\u0131ml\u0131 ilk S\xFCper Admin e-posta adresi ger\xE7ekle\u015Ftirebilir."
    );
    return;
  }
  if (!auth.emailVerified) {
    sendError(
      res,
      403,
      "EMAIL_VERIFICATION_REQUIRED",
      "Verify your email address before claiming the initial super admin role.",
      "\u0130lk S\xFCper Admin yetkisini almadan \xF6nce l\xFCtfen e-posta adresinizi do\u011Frulay\u0131n."
    );
    return;
  }
  if (ADMIN_BOOTSTRAP_SECRET) {
    const provided = sanitizeText(req.body?.bootstrapSecret, 200);
    const a = Buffer.from(provided);
    const b = Buffer.from(ADMIN_BOOTSTRAP_SECRET);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      sendError(
        res,
        403,
        "INVALID_BOOTSTRAP_SECRET",
        "Invalid bootstrap secret.",
        "\u0130lk kurulum g\xFCvenlik kodu hatal\u0131."
      );
      return;
    }
  }
  const { count, error: countErr } = await adminClient.from("users").select("id", { count: "exact", head: true }).eq("role", "admin").eq("account_status", "active");
  if (countErr) {
    sendError(res, 500, "DB_ERROR", countErr.message, "Veritaban\u0131 kontrol hatas\u0131.");
    return;
  }
  if ((count || 0) > 0) {
    sendError(
      res,
      409,
      "ALREADY_BOOTSTRAPPED",
      "An active super admin already exists. Bootstrap is permanently locked.",
      "Etkin bir S\xFCper Admin zaten mevcut. \u0130lk kurulum kal\u0131c\u0131 olarak kilitlenmi\u015Ftir."
    );
    return;
  }
  const rpcRes = await adminClient.rpc("bootstrap_initial_super_admin", {
    target_email: INITIAL_SUPER_ADMIN_EMAIL
  });
  if (!rpcRes.error && rpcRes.data && rpcRes.data.ok) {
    res.json({
      ok: true,
      userId: auth.userId,
      email: auth.email,
      role: "admin"
    });
    return;
  }
  const { error: upsertErr } = await adminClient.from("users").upsert(
    { id: auth.userId, email: auth.email, role: "admin", account_status: "active" },
    { onConflict: "id" }
  );
  if (upsertErr) {
    sendError(res, 500, "BOOTSTRAP_FAILED", upsertErr.message, "\u0130lk S\xFCper Admin atamas\u0131 ba\u015Far\u0131s\u0131z oldu.");
    return;
  }
  await writeAdminAuditLog({
    actorUserId: auth.userId,
    actorEmail: auth.email,
    action: "bootstrap.initial_super_admin",
    targetType: "user",
    targetId: auth.userId,
    details: { method: "server_bootstrap_route" },
    req
  });
  res.json({ ok: true, userId: auth.userId, email: auth.email, role: "admin" });
});
app.get(
  "/api/admin/overview",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (_req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const sevenDaysAgo = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
    const [
      usersAll,
      learners,
      parents,
      editors,
      admins,
      courses,
      units,
      lessons,
      exercises,
      speakingSessions,
      auditLogs,
      recentLogs,
      completedLessonsAll,
      activeStreaksRes,
      profilesXpRes,
      recentLearningRes
    ] = await Promise.all([
      adminClient.from("users").select("id", { count: "exact", head: true }),
      adminClient.from("users").select("id", { count: "exact", head: true }).eq("role", "learner"),
      adminClient.from("users").select("id", { count: "exact", head: true }).eq("role", "parent"),
      adminClient.from("users").select("id", { count: "exact", head: true }).eq("role", "content_editor"),
      adminClient.from("users").select("id", { count: "exact", head: true }).eq("role", "admin"),
      adminClient.from("courses").select("id", { count: "exact", head: true }),
      adminClient.from("units").select("id", { count: "exact", head: true }),
      adminClient.from("lessons").select("id", { count: "exact", head: true }),
      adminClient.from("exercises").select("id", { count: "exact", head: true }),
      adminClient.from("speaking_sessions").select("id", { count: "exact", head: true }),
      adminClient.from("admin_audit_logs").select("id", { count: "exact", head: true }),
      adminClient.from("admin_audit_logs").select("id, actor_user_id, actor_email, action, target_type, target_id, details, created_at").order("created_at", { ascending: false }).limit(12),
      adminClient.from("user_progress").select("id", { count: "exact", head: true }).eq("status", "completed"),
      adminClient.from("daily_streaks").select("user_id", { count: "exact", head: true }).gte("last_active_date", sevenDaysAgo),
      adminClient.from("user_profiles").select("user_id, total_xp, current_cefr_level, display_name"),
      adminClient.from("learning_activity_logs").select("id, user_id, event_type, entity_slug, xp_awarded, score, created_at").order("created_at", { ascending: false }).limit(15)
    ]);
    const totalStudentXp = (profilesXpRes.data || []).reduce((acc, p) => acc + (p.total_xp || 0), 0);
    const { data: learnerUsers } = await adminClient.from("users").select("id, email").eq("role", "learner").limit(100);
    const learnerIds = (learnerUsers || []).map((u) => u.id);
    let learnerProgressReport = [];
    if (learnerIds.length > 0) {
      const [lProgRes, lStreakRes] = await Promise.all([
        adminClient.from("user_progress").select("user_id").eq("status", "completed").in("user_id", learnerIds),
        adminClient.from("daily_streaks").select("user_id, current_streak, last_active_date").in("user_id", learnerIds)
      ]);
      const compCount = /* @__PURE__ */ new Map();
      for (const r of lProgRes.data || []) {
        compCount.set(r.user_id, (compCount.get(r.user_id) || 0) + 1);
      }
      const pMap = new Map((profilesXpRes.data || []).map((p) => [p.user_id, p]));
      const sMap = new Map((lStreakRes.data || []).map((s) => [s.user_id, s]));
      learnerProgressReport = (learnerUsers || []).map((u) => {
        const prof = pMap.get(u.id);
        const st = sMap.get(u.id);
        return {
          userId: u.id,
          email: u.email,
          displayName: prof?.display_name || u.email.split("@")[0],
          cefrLevel: prof?.current_cefr_level || "A1",
          totalXp: Number(prof?.total_xp) || 0,
          completedLessons: compCount.get(u.id) || 0,
          currentStreak: Number(st?.current_streak) || 0,
          lastActiveDate: st?.last_active_date || null
        };
      });
    }
    res.json({
      counts: {
        users: usersAll.count || 0,
        learners: learners.count || 0,
        activeLearners: activeStreaksRes.count || 0,
        parents: parents.count || 0,
        contentEditors: editors.count || 0,
        admins: admins.count || 0,
        courses: courses.count || 0,
        units: units.count || 0,
        lessons: lessons.count || 0,
        exercises: exercises.count || 0,
        completedLessons: completedLessonsAll.count || 0,
        totalStudentXp,
        speakingSessions: speakingSessions.count || 0,
        auditLogs: auditLogs.count || 0
      },
      learnerProgressReport,
      recentLearningActivities: recentLearningRes.error ? [] : recentLearningRes.data || [],
      recentLogs: recentLogs.data || []
    });
  }
);
async function loadAdminUsers(adminClient, search) {
  let query = adminClient.from("users").select("id, email, role, account_status, created_at").order("created_at", { ascending: false }).limit(200);
  if (search) {
    const safe = search.replace(/[^a-zA-Z0-9@._-]/g, "");
    if (safe) query = query.ilike("email", `%${safe}%`);
  }
  const { data: users, error } = await query;
  if (error || !users) return { error: error?.message || "Could not load users", users: [] };
  const ids = users.map((u) => u.id);
  if (ids.length === 0) return { users: [] };
  const [profiles, streaks, parentals, subs] = await Promise.all([
    adminClient.from("user_profiles").select("user_id, display_name, age_group, current_cefr_level, total_xp, onboarding_completed, last_synced_at").in("user_id", ids),
    adminClient.from("daily_streaks").select("user_id, current_streak, longest_streak").in("user_id", ids),
    adminClient.from("parental_controls").select("user_id, parent_email, consent_verified, daily_screen_limit_minutes").in("user_id", ids),
    adminClient.from("subscriptions").select("user_id, tier, status").in("user_id", ids)
  ]);
  const pMap = new Map((profiles.data || []).map((r) => [r.user_id, r]));
  const sMap = new Map((streaks.data || []).map((r) => [r.user_id, r]));
  const pcMap = new Map((parentals.data || []).map((r) => [r.user_id, r]));
  const subMap = new Map((subs.data || []).map((r) => [r.user_id, r]));
  return {
    users: users.map((u) => ({
      ...u,
      profile: pMap.get(u.id) || null,
      streak: sMap.get(u.id) || null,
      parental: pcMap.get(u.id) || null,
      subscription: subMap.get(u.id) || null
    }))
  };
}
app.get("/api/admin/users", requireAuth, requireRole(["admin"]), async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const q = sanitizeText(req.query?.q, 80);
  const result = await loadAdminUsers(adminClient, q);
  if (result.error) {
    sendError(res, 500, "DB_ERROR", result.error, "Kullan\u0131c\u0131lar y\xFCklenemedi.");
    return;
  }
  res.json({ users: result.users });
});
app.patch(
  "/api/admin/users/:id/role",
  requireAuth,
  requireRole(["admin"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const targetId = sanitizeText(req.params.id, 64);
    const nextRole = sanitizeText(req.body?.role, 32);
    if (!isUuid(targetId)) {
      sendError(res, 400, "INVALID_USER_ID", "Invalid user ID.", "Ge\xE7ersiz kullan\u0131c\u0131 kimli\u011Fi.");
      return;
    }
    if (!["learner", "parent", "content_editor", "admin"].includes(nextRole)) {
      sendError(res, 400, "INVALID_ROLE", "Invalid role specified.", "Ge\xE7ersiz rol se\xE7ildi.");
      return;
    }
    if (targetId === auth.userId && nextRole !== "admin") {
      sendError(
        res,
        400,
        "CANNOT_DEMOTE_SELF",
        "Super admins cannot remove their own admin role.",
        "S\xFCper Admin kendi admin yetkisini kald\u0131ramaz."
      );
      return;
    }
    const { data: existing } = await adminClient.from("users").select("id, email, role, account_status").eq("id", targetId).maybeSingle();
    if (!existing) {
      sendError(res, 404, "USER_NOT_FOUND", "User not found.", "Kullan\u0131c\u0131 bulunamad\u0131.");
      return;
    }
    if (existing.role === "admin" && nextRole !== "admin") {
      const { count } = await adminClient.from("users").select("id", { count: "exact", head: true }).eq("role", "admin").eq("account_status", "active");
      if ((count || 0) <= 1) {
        sendError(
          res,
          400,
          "LAST_SUPER_ADMIN",
          "Cannot demote the last active super admin.",
          "Sistemdeki son aktif S\xFCper Admin rol\xFC kald\u0131r\u0131lamaz."
        );
        return;
      }
    }
    const { data: updated, error } = await adminClient.from("users").update({ role: nextRole }).eq("id", targetId).select("id, email, role, account_status, created_at").single();
    if (error) {
      sendError(res, 500, "UPDATE_FAILED", error.message, "Rol g\xFCncellenemedi.");
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "user.role_updated",
      targetType: "user",
      targetId,
      details: { previousRole: existing.role, nextRole, targetEmail: existing.email },
      req
    });
    res.json({ ok: true, user: updated });
  }
);
app.patch(
  "/api/admin/users/:id/status",
  requireAuth,
  requireRole(["admin"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const targetId = sanitizeText(req.params.id, 64);
    const nextStatus = sanitizeText(req.body?.accountStatus, 32);
    if (!isUuid(targetId)) {
      sendError(res, 400, "INVALID_USER_ID", "Invalid user ID.", "Ge\xE7ersiz kullan\u0131c\u0131 kimli\u011Fi.");
      return;
    }
    if (!["active", "pending_consent", "suspended"].includes(nextStatus)) {
      sendError(res, 400, "INVALID_STATUS", "Invalid account status.", "Ge\xE7ersiz hesap durumu.");
      return;
    }
    if (targetId === auth.userId && nextStatus !== "active") {
      sendError(
        res,
        400,
        "CANNOT_SUSPEND_SELF",
        "Super admins cannot suspend their own account.",
        "S\xFCper Admin kendi hesab\u0131n\u0131 ask\u0131ya alamaz."
      );
      return;
    }
    const { data: updated, error } = await adminClient.from("users").update({ account_status: nextStatus }).eq("id", targetId).select("id, email, role, account_status, created_at").single();
    if (error) {
      sendError(res, 500, "UPDATE_FAILED", error.message, "Hesap durumu g\xFCncellenemedi.");
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "user.status_updated",
      targetType: "user",
      targetId,
      details: { nextStatus },
      req
    });
    res.json({ ok: true, user: updated });
  }
);
app.get("/api/admin/parents", requireAuth, requireRole(["admin"]), async (_req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const [linksRes, allUsers] = await Promise.all([
    adminClient.from("parent_child_links").select("*").order("created_at", { ascending: false }),
    loadAdminUsers(adminClient)
  ]);
  const migration002Missing = linksRes.error?.code === "PGRST205";
  const parents = allUsers.users.filter((u) => u.role === "parent" || u.role === "admin");
  const children = allUsers.users.filter((u) => u.role === "learner");
  res.json({
    links: migration002Missing ? [] : linksRes.data || [],
    parents,
    children,
    migration002Missing
  });
});
app.post(
  "/api/admin/parents/link",
  requireAuth,
  requireRole(["admin"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const parentUserId = sanitizeText(req.body?.parentUserId, 64);
    const childUserId = sanitizeText(req.body?.childUserId, 64);
    const relationship = req.body?.relationship === "guardian" ? "guardian" : "parent";
    if (!isUuid(parentUserId) || !isUuid(childUserId) || parentUserId === childUserId) {
      sendError(res, 400, "INVALID_LINK", "Select two different valid users.", "\u0130ki farkl\u0131 ge\xE7erli kullan\u0131c\u0131 se\xE7in.");
      return;
    }
    const { data: link, error } = await adminClient.from("parent_child_links").upsert(
      {
        parent_user_id: parentUserId,
        child_user_id: childUserId,
        relationship,
        status: "active",
        verified_at: (/* @__PURE__ */ new Date()).toISOString()
      },
      { onConflict: "parent_user_id,child_user_id" }
    ).select("*").single();
    if (error) {
      sendError(res, 500, "LINK_FAILED", error.message, "Veli-\xF6\u011Frenci ba\u011Flant\u0131s\u0131 olu\u015Fturulamad\u0131.");
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "parent.child_linked",
      targetType: "parent_child_link",
      targetId: link.id,
      details: { parentUserId, childUserId, relationship },
      req
    });
    res.json({ ok: true, link });
  }
);
app.patch(
  "/api/admin/parents/:childId/consent",
  requireAuth,
  requireRole(["admin"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const childId = sanitizeText(req.params.childId, 64);
    if (!isUuid(childId)) {
      sendError(res, 400, "INVALID_USER_ID", "Invalid student ID.", "Ge\xE7ersiz \xF6\u011Frenci kimli\u011Fi.");
      return;
    }
    const consentVerified = Boolean(req.body?.consentVerified);
    const { error } = await adminClient.from("parental_controls").upsert(
      {
        user_id: childId,
        consent_verified: consentVerified,
        consent_verified_at: consentVerified ? (/* @__PURE__ */ new Date()).toISOString() : null
      },
      { onConflict: "user_id" }
    );
    if (error) {
      sendError(res, 500, "UPDATE_FAILED", error.message, "Veli onay\u0131 g\xFCncellenemedi.");
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "parental.consent_verified",
      targetType: "user",
      targetId: childId,
      details: { consentVerified },
      req
    });
    res.json({ ok: true });
  }
);
app.get(
  "/api/parent/children",
  requireAuth,
  requireRole(["parent", "admin"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const { data: links } = await adminClient.from("parent_child_links").select("child_user_id").eq("parent_user_id", auth.userId).eq("status", "active");
    const childIds = (links || []).map((l) => l.child_user_id);
    if (childIds.length === 0) {
      res.json({ children: [] });
      return;
    }
    const all = await loadAdminUsers(adminClient);
    res.json({ children: all.users.filter((u) => childIds.includes(u.id)) });
  }
);
app.get(
  "/api/admin/curriculum",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (_req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const [languages, levels, courses, units, lessons, exercises, vocab] = await Promise.all([
      adminClient.from("languages").select("*").order("sort_order"),
      adminClient.from("language_levels").select("*").order("sort_order"),
      adminClient.from("courses").select("id, slug, title_en, title_tr, is_published, language_level_id").order("created_at"),
      adminClient.from("units").select("id, course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published").order("unit_number"),
      adminClient.from("lessons").select("id, unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published").order("lesson_number"),
      adminClient.from("exercises").select("id, lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, difficulty").order("exercise_order").limit(300),
      adminClient.from("vocabulary").select("id", { count: "exact", head: true })
    ]);
    res.json({
      languages: languages.data || [],
      levels: levels.data || [],
      courses: courses.data || [],
      units: units.data || [],
      lessons: lessons.data || [],
      exercises: exercises.data || [],
      vocabularyCount: vocab.count || 0
    });
  }
);
app.post(
  "/api/admin/units",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const courseId = sanitizeText(req.body?.course_id, 64);
    const slug = sanitizeText(req.body?.slug, 80).replace(/[^a-zA-Z0-9_-]/g, "");
    const unitNumber = Math.max(1, Math.min(200, Number(req.body?.unit_number) || 1));
    const titleEn = sanitizeText(req.body?.title_en, 160);
    const titleTr = sanitizeText(req.body?.title_tr, 160);
    const objectiveEn = sanitizeText(req.body?.objective_en, 300) || titleEn;
    const objectiveTr = sanitizeText(req.body?.objective_tr, 300) || titleTr;
    const isPublished = Boolean(req.body?.is_published);
    if (!isUuid(courseId) || !titleEn || !titleTr) {
      sendError(res, 400, "INVALID_UNIT", "Course, English title, and Turkish title are required.", "Kurs, \u0130ngilizce ve T\xFCrk\xE7e ba\u015Fl\u0131k zorunludur.");
      return;
    }
    const { data, error } = await adminClient.from("units").insert({
      course_id: courseId,
      slug: slug || null,
      unit_number: unitNumber,
      title_en: titleEn,
      title_tr: titleTr,
      objective_en: objectiveEn,
      objective_tr: objectiveTr,
      is_published: isPublished
    }).select("id").single();
    if (error) {
      sendError(res, 500, "CREATE_FAILED", error.message, "\xDCnite olu\u015Fturulamad\u0131.");
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "unit.created",
      targetType: "unit",
      targetId: data.id,
      details: { titleTr, unitNumber, isPublished },
      req
    });
    res.json({ ok: true, id: data.id });
  }
);
app.post(
  "/api/admin/lessons",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const unitId = sanitizeText(req.body?.unit_id, 64);
    const slug = sanitizeText(req.body?.slug, 80).replace(/[^a-zA-Z0-9_-]/g, "");
    const lessonNumber = Math.max(1, Math.min(200, Number(req.body?.lesson_number) || 1));
    const allowedTypes = ["vocabulary", "grammar", "listening", "reading", "writing", "speaking", "mixed"];
    const lessonType = allowedTypes.includes(req.body?.lesson_type) ? req.body.lesson_type : "mixed";
    const titleEn = sanitizeText(req.body?.title_en, 160);
    const titleTr = sanitizeText(req.body?.title_tr, 160);
    const xpReward = Math.max(5, Math.min(200, Number(req.body?.xp_reward) || 20));
    const estimatedMinutes = Math.max(1, Math.min(120, Number(req.body?.estimated_minutes) || 5));
    const isPublished = Boolean(req.body?.is_published);
    if (!isUuid(unitId) || !titleEn || !titleTr) {
      sendError(res, 400, "INVALID_LESSON", "Unit and titles are required.", "\xDCnite ve ba\u015Fl\u0131klar zorunludur.");
      return;
    }
    const { data, error } = await adminClient.from("lessons").insert({
      unit_id: unitId,
      slug: slug || null,
      lesson_number: lessonNumber,
      lesson_type: lessonType,
      title_en: titleEn,
      title_tr: titleTr,
      xp_reward: xpReward,
      estimated_minutes: estimatedMinutes,
      is_published: isPublished
    }).select("id").single();
    if (error) {
      sendError(res, 500, "CREATE_FAILED", error.message, "Ders olu\u015Fturulamad\u0131.");
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "lesson.created",
      targetType: "lesson",
      targetId: data.id,
      details: { titleTr, lessonNumber, lessonType, isPublished },
      req
    });
    res.json({ ok: true, id: data.id });
  }
);
app.delete(
  "/api/admin/lessons/:id",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const id = sanitizeText(req.params.id, 64);
    if (!isUuid(id)) {
      sendError(res, 400, "INVALID_ID", "Invalid lesson ID.", "Ge\xE7ersiz ders kimli\u011Fi.");
      return;
    }
    const { error } = await adminClient.from("lessons").delete().eq("id", id);
    if (error) {
      sendError(res, 500, "DELETE_FAILED", error.message, "Ders silinemedi.");
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "lesson.deleted",
      targetType: "lesson",
      targetId: id,
      req
    });
    res.json({ ok: true });
  }
);
app.post(
  "/api/admin/exercises",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const lessonId = sanitizeText(req.body?.lesson_id, 64);
    const exerciseOrder = Math.max(1, Math.min(200, Number(req.body?.exercise_order) || 1));
    const allowedTypes = [
      "multiple_choice",
      "word_matching",
      "sentence_ordering",
      "fill_blank",
      "listening",
      "image_vocab",
      "translation",
      "spelling",
      "pronunciation",
      "sentence_construction",
      "reading",
      "writing",
      "speaking"
    ];
    const exerciseType = allowedTypes.includes(req.body?.exercise_type) ? req.body.exercise_type : "multiple_choice";
    const promptEn = sanitizeText(req.body?.prompt_en, 500);
    const promptTr = sanitizeText(req.body?.prompt_tr, 500) || null;
    const answerKey = sanitizeText(req.body?.answer_key, 300) || null;
    const difficulty = Math.max(1, Math.min(5, Number(req.body?.difficulty) || 1));
    if (!isUuid(lessonId) || !promptEn) {
      sendError(res, 400, "INVALID_EXERCISE", "Lesson and prompt are required.", "Ders ve soru metni zorunludur.");
      return;
    }
    const { data, error } = await adminClient.from("exercises").insert({
      lesson_id: lessonId,
      exercise_order: exerciseOrder,
      exercise_type: exerciseType,
      prompt_en: promptEn,
      prompt_tr: promptTr,
      answer_key: answerKey,
      difficulty
    }).select("id").single();
    if (error) {
      sendError(res, 500, "CREATE_FAILED", error.message, "Soru olu\u015Fturulamad\u0131.");
      return;
    }
    const options = Array.isArray(req.body?.options) ? req.body.options.slice(0, 8) : [];
    if (options.length > 0) {
      await adminClient.from("exercise_options").insert(
        options.filter((o) => sanitizeText(o?.label, 200)).map((o, idx) => ({
          exercise_id: data.id,
          label: sanitizeText(o.label, 200),
          is_correct: Boolean(o.is_correct),
          sort_order: idx + 1
        }))
      );
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "exercise.created",
      targetType: "exercise",
      targetId: data.id,
      details: { lessonId, exerciseType },
      req
    });
    res.json({ ok: true, id: data.id });
  }
);
app.delete(
  "/api/admin/exercises/:id",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const id = sanitizeText(req.params.id, 64);
    if (!isUuid(id)) {
      sendError(res, 400, "INVALID_ID", "Invalid exercise ID.", "Ge\xE7ersiz soru kimli\u011Fi.");
      return;
    }
    const { error } = await adminClient.from("exercises").delete().eq("id", id);
    if (error) {
      sendError(res, 500, "DELETE_FAILED", error.message, "Soru silinemedi.");
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "exercise.deleted",
      targetType: "exercise",
      targetId: id,
      req
    });
    res.json({ ok: true });
  }
);
app.post(
  "/api/admin/publish",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const entity = sanitizeText(req.body?.entity, 24);
    const id = sanitizeText(req.body?.id, 64);
    const isPublished = Boolean(req.body?.isPublished);
    const tableMap = {
      course: "courses",
      unit: "units",
      lesson: "lessons",
      vocabulary: "vocabulary"
    };
    const table = tableMap[entity];
    if (!table || !isUuid(id)) {
      sendError(res, 400, "INVALID_PUBLISH_REQUEST", "Invalid entity or ID.", "Ge\xE7ersiz i\xE7erik veya kimlik.");
      return;
    }
    const { error } = await adminClient.from(table).update({ is_published: isPublished }).eq("id", id);
    if (error) {
      sendError(res, 500, "PUBLISH_FAILED", error.message, "Yay\u0131n durumu g\xFCncellenemedi.");
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: isPublished ? `${entity}.published` : `${entity}.unpublished`,
      targetType: entity,
      targetId: id,
      details: { isPublished },
      req
    });
    res.json({ ok: true });
  }
);
app.get(
  "/api/admin/audit-logs",
  requireAuth,
  requireRole(["admin"]),
  async (_req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const { data, error } = await adminClient.from("admin_audit_logs").select("id, actor_user_id, actor_email, action, target_type, target_id, details, created_at").order("created_at", { ascending: false }).limit(200);
    if (error) {
      if (error.code === "PGRST205") {
        sendError(
          res,
          503,
          "MIGRATION_002_REQUIRED",
          "admin_audit_logs table is missing. Run supabase/migrations/002_rbac_admin_and_sync.sql in Supabase SQL Editor.",
          "admin_audit_logs tablosu hen\xFCz olu\u015Fturulmam\u0131\u015F. Supabase SQL Editor \xFCzerinde supabase/migrations/002_rbac_admin_and_sync.sql dosyas\u0131n\u0131 \xE7al\u0131\u015Ft\u0131r\u0131n."
        );
        return;
      }
      sendError(res, 500, "DB_ERROR", error.message, "\u0130\u015Flem kay\u0131tlar\u0131 y\xFCklenemedi.");
      return;
    }
    res.json({ logs: data || [] });
  }
);
app.get(
  "/api/admin/verify-setup",
  requireAuth,
  requireRole(["admin"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const [
      authUserRes,
      langsRes,
      levelsRes,
      coursesRes,
      unitsRes,
      lessonsRes,
      exercisesRes,
      vocabRes,
      achRes,
      missionsRes,
      auditCheck,
      linksCheck,
      xpEventsCheck,
      activityLogsCheck,
      billingEventsCheck,
      ttsCacheCheck,
      referralCodesCheck,
      referralRedemptionsCheck,
      classroomsCheck,
      classroomMembersCheck,
      classroomAssignmentsCheck,
      productEventsCheck
    ] = await Promise.all([
      adminClient.auth.admin.getUserById(auth.userId),
      adminClient.from("languages").select("id", { count: "exact", head: true }),
      adminClient.from("language_levels").select("id", { count: "exact", head: true }),
      adminClient.from("courses").select("id", { count: "exact", head: true }),
      adminClient.from("units").select("id", { count: "exact", head: true }),
      adminClient.from("lessons").select("id", { count: "exact", head: true }),
      adminClient.from("exercises").select("id", { count: "exact", head: true }),
      adminClient.from("vocabulary").select("id", { count: "exact", head: true }),
      adminClient.from("achievements").select("id", { count: "exact", head: true }),
      adminClient.from("daily_missions").select("id", { count: "exact", head: true }),
      adminClient.from("admin_audit_logs").select("id").limit(1),
      adminClient.from("parent_child_links").select("id").limit(1),
      adminClient.from("xp_events").select("id").limit(1),
      adminClient.from("learning_activity_logs").select("id").limit(1),
      adminClient.from("billing_events").select("id").limit(1),
      adminClient.from("tts_audio_cache").select("cache_key").limit(1),
      adminClient.from("referral_codes").select("user_id").limit(1),
      adminClient.from("referral_redemptions").select("id").limit(1),
      adminClient.from("classrooms").select("id").limit(1),
      adminClient.from("classroom_members").select("id").limit(1),
      adminClient.from("classroom_assignments").select("id").limit(1),
      adminClient.from("product_events").select("id").limit(1)
    ]);
    const [rpcCheck, xpRpcCheck] = await Promise.all([
      adminClient.rpc("bootstrap_initial_super_admin", {
        target_email: "__verify_only__"
      }),
      adminClient.rpc("award_xp_atomic", {
        p_user_id: "00000000-0000-0000-0000-000000000000",
        p_source_type: "lesson_complete",
        p_source_id: "__verify_only__",
        p_xp_amount: 0,
        p_idempotency_key: "__verify_only__",
        p_metadata: {}
      })
    ]);
    const bootstrapRpcReady = !rpcCheck.error || rpcCheck.error.code !== "PGRST202";
    const xpRpcReady = !xpRpcCheck.error || xpRpcCheck.error.code !== "PGRST202";
    const authUser = authUserRes.data?.user;
    res.json({
      adminEmail: auth.email,
      adminRole: auth.role,
      emailConfirmedAt: authUser?.email_confirmed_at || null,
      emailVerified: Boolean(authUser?.email_confirmed_at),
      migration002: {
        admin_audit_logs: !auditCheck.error && auditCheck.status >= 200 && auditCheck.status < 300,
        parent_child_links: !linksCheck.error && linksCheck.status >= 200 && linksCheck.status < 300,
        bootstrap_rpc: bootstrapRpcReady
      },
      migration005: {
        xp_events: !xpEventsCheck.error && xpEventsCheck.status >= 200 && xpEventsCheck.status < 300,
        learning_activity_logs: !activityLogsCheck.error && activityLogsCheck.status >= 200 && activityLogsCheck.status < 300,
        award_xp_atomic_rpc: xpRpcReady
      },
      migration006: {
        billing_events: !billingEventsCheck.error && billingEventsCheck.status >= 200 && billingEventsCheck.status < 300,
        tts_audio_cache: !ttsCacheCheck.error && ttsCacheCheck.status >= 200 && ttsCacheCheck.status < 300,
        referral_codes: !referralCodesCheck.error && referralCodesCheck.status >= 200 && referralCodesCheck.status < 300,
        referral_redemptions: !referralRedemptionsCheck.error && referralRedemptionsCheck.status >= 200 && referralRedemptionsCheck.status < 300,
        classrooms: !classroomsCheck.error && classroomsCheck.status >= 200 && classroomsCheck.status < 300,
        classroom_members: !classroomMembersCheck.error && classroomMembersCheck.status >= 200 && classroomMembersCheck.status < 300,
        classroom_assignments: !classroomAssignmentsCheck.error && classroomAssignmentsCheck.status >= 200 && classroomAssignmentsCheck.status < 300,
        product_events: !productEventsCheck.error && productEventsCheck.status >= 200 && productEventsCheck.status < 300
      },
      catalogCounts: {
        languages: langsRes.count || 0,
        language_levels: levelsRes.count || 0,
        courses: coursesRes.count || 0,
        units: unitsRes.count || 0,
        lessons: lessonsRes.count || 0,
        exercises: exercisesRes.count || 0,
        vocabulary: vocabRes.count || 0,
        achievements: achRes.count || 0,
        daily_missions: missionsRes.count || 0
      }
    });
  }
);
app.post(
  "/api/admin/seed-catalog",
  requireAuth,
  requireRole(["admin"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    try {
      const { error: langErr } = await adminClient.from("languages").upsert(
        [
          { code: "en", name_en: "English", name_tr: "\u0130ngilizce", release_status: "live", sort_order: 1 },
          { code: "de", name_en: "German", name_tr: "Almanca", release_status: "planned", sort_order: 2 },
          { code: "fr", name_en: "French", name_tr: "Frans\u0131zca", release_status: "planned", sort_order: 3 },
          { code: "es", name_en: "Spanish", name_tr: "\u0130spanyolca", release_status: "planned", sort_order: 4 },
          { code: "it", name_en: "Italian", name_tr: "\u0130talyanca", release_status: "planned", sort_order: 5 },
          { code: "ru", name_en: "Russian", name_tr: "Rus\xE7a", release_status: "planned", sort_order: 6 },
          { code: "ar", name_en: "Arabic", name_tr: "Arap\xE7a", release_status: "planned", sort_order: 7 },
          { code: "tr", name_en: "Turkish (for learners)", name_tr: "T\xFCrk\xE7e (Yabanc\u0131lar i\xE7in)", release_status: "planned", sort_order: 8 }
        ],
        { onConflict: "code", ignoreDuplicates: true }
      );
      if (langErr) throw langErr;
      const { data: enLang, error: enFetchErr } = await adminClient.from("languages").select("id").eq("code", "en").single();
      if (enFetchErr || !enLang) throw enFetchErr || new Error("English language row missing");
      const { error: lvlErr } = await adminClient.from("language_levels").upsert(
        [
          { language_id: enLang.id, cefr_code: "Pre-A1", title_en: "Starter Foundations", title_tr: "Ba\u015Flang\u0131\xE7 Temelleri", content_status: "published", sort_order: 1 },
          { language_id: enLang.id, cefr_code: "A1", title_en: "Elementary English", title_tr: "Temel \u0130ngilizce", content_status: "published", sort_order: 2 },
          { language_id: enLang.id, cefr_code: "A2", title_en: "Pre-Intermediate", title_tr: "Temel \xDCst\xFC", content_status: "in_progress", sort_order: 3 },
          { language_id: enLang.id, cefr_code: "B1", title_en: "Intermediate", title_tr: "Ba\u011F\u0131ms\u0131z", content_status: "planned", sort_order: 4 },
          { language_id: enLang.id, cefr_code: "B2", title_en: "Upper Intermediate", title_tr: "\u0130leri", content_status: "planned", sort_order: 5 },
          { language_id: enLang.id, cefr_code: "C1", title_en: "Advanced", title_tr: "Yetkin", content_status: "planned", sort_order: 6 },
          { language_id: enLang.id, cefr_code: "C2", title_en: "Proficiency", title_tr: "Ustal\u0131k", content_status: "planned", sort_order: 7 }
        ],
        { onConflict: "language_id,cefr_code", ignoreDuplicates: true }
      );
      if (lvlErr) throw lvlErr;
      const { data: lvlRows } = await adminClient.from("language_levels").select("id, cefr_code").eq("language_id", enLang.id).in("cefr_code", ["Pre-A1", "A1", "A2"]);
      const preA1Id = lvlRows?.find((l) => l.cefr_code === "Pre-A1")?.id;
      const a1Id = lvlRows?.find((l) => l.cefr_code === "A1")?.id;
      const a2Id = lvlRows?.find((l) => l.cefr_code === "A2")?.id;
      const courseSeed = [
        preA1Id && {
          language_level_id: preA1Id,
          slug: "english-pre-a1-core",
          title_en: "English Pre-A1 Starter Track",
          title_tr: "\u0130ngilizce Pre-A1 Ba\u015Flang\u0131\xE7 Program\u0131",
          description_en: "First sounds, greetings, and core everyday words.",
          description_tr: "\u0130lk sesler, selamla\u015Fma ve temel g\xFCnl\xFCk kelimeler.",
          is_published: true
        },
        a1Id && {
          language_level_id: a1Id,
          slug: "english-a1-core",
          title_en: "English A1 Core Track",
          title_tr: "\u0130ngilizce A1 Temel Program",
          description_en: "Structured everyday English with listening, reading, writing, and AI speaking.",
          description_tr: "Dinleme, okuma, yazma ve AI konu\u015Fma ile yap\u0131land\u0131r\u0131lm\u0131\u015F temel \u0130ngilizce.",
          is_published: true
        },
        a2Id && {
          language_level_id: a2Id,
          slug: "english-a2-preview",
          title_en: "English A2 Growth Track",
          title_tr: "\u0130ngilizce A2 Geli\u015Fim Program\u0131",
          description_en: "Everyday plans, experiences, shopping, and preferences.",
          description_tr: "G\xFCnl\xFCk planlar, deneyimler, al\u0131\u015Fveri\u015F ve tercihler.",
          is_published: true
        }
      ].filter(Boolean);
      if (courseSeed.length > 0) {
        const { error: courseErr } = await adminClient.from("courses").upsert(courseSeed, { onConflict: "slug", ignoreDuplicates: true });
        if (courseErr) throw courseErr;
      }
      const { data: courseRows } = await adminClient.from("courses").select("id, slug").in("slug", ["english-pre-a1-core", "english-a1-core", "english-a2-preview"]);
      const courseByCefr = {
        "Pre-A1": courseRows?.find((c) => c.slug === "english-pre-a1-core")?.id,
        A1: courseRows?.find((c) => c.slug === "english-a1-core")?.id,
        A2: courseRows?.find((c) => c.slug === "english-a2-preview")?.id
      };
      const unitPayloads = CURRICULUM_UNITS.map((u) => {
        const courseId = courseByCefr[u.cefr] || courseByCefr.A1;
        if (!courseId) return null;
        return {
          course_id: courseId,
          slug: u.id,
          unit_number: u.unitNumber,
          title_en: u.titleEn,
          title_tr: u.titleTr,
          objective_en: u.objectiveEn,
          objective_tr: u.objectiveTr,
          is_published: true
        };
      }).filter((x) => Boolean(x));
      if (unitPayloads.length > 0) {
        const { error: unitErr } = await adminClient.from("units").upsert(unitPayloads, { onConflict: "slug", ignoreDuplicates: true });
        if (unitErr) throw unitErr;
      }
      const { data: unitRows } = await adminClient.from("units").select("id, slug").in("slug", CURRICULUM_UNITS.map((u) => u.id));
      const unitIdMap = new Map(
        (unitRows || []).filter((r) => r.slug).map((r) => [r.slug, r.id])
      );
      const vocabPayloads = VOCABULARY_BANK.map((v) => ({
        language_id: enLang.id,
        unit_id: unitIdMap.get(v.unitId) || null,
        slug: v.id,
        term: v.term,
        translation_tr: v.translationTr,
        phonetic: v.phonetic,
        part_of_speech: v.partOfSpeech,
        example_en: v.exampleEn,
        example_tr: v.exampleTr,
        difficulty: Math.max(1, Math.min(5, v.difficulty)),
        is_published: true
      }));
      if (vocabPayloads.length > 0) {
        const { error: vocabErr } = await adminClient.from("vocabulary").upsert(vocabPayloads, { onConflict: "slug", ignoreDuplicates: true });
        if (vocabErr) throw vocabErr;
      }
      const lessonPayloads = CURRICULUM_UNITS.flatMap(
        (u) => u.lessons.map((l) => {
          const unitUuid = unitIdMap.get(u.id);
          if (!unitUuid) return null;
          return {
            unit_id: unitUuid,
            slug: l.id,
            lesson_number: l.lessonNumber,
            lesson_type: l.lessonType,
            title_en: l.titleEn,
            title_tr: l.titleTr,
            xp_reward: l.xpReward,
            estimated_minutes: l.estimatedMinutes,
            is_published: true
          };
        }).filter((x) => Boolean(x))
      );
      if (lessonPayloads.length > 0) {
        const { error: lessonErr } = await adminClient.from("lessons").upsert(lessonPayloads, { onConflict: "slug", ignoreDuplicates: true });
        if (lessonErr) throw lessonErr;
      }
      const { data: lessonRows } = await adminClient.from("lessons").select("id, slug").in("slug", lessonPayloads.map((l) => l.slug));
      const lessonIdMap = new Map(
        (lessonRows || []).filter((r) => r.slug).map((r) => [r.slug, r.id])
      );
      const { data: existingExercises } = await adminClient.from("exercises").select("lesson_id, exercise_order");
      const existingExSet = new Set(
        (existingExercises || []).map((e) => `${e.lesson_id}:${e.exercise_order}`)
      );
      let seededExercises = 0;
      let seededOptions = 0;
      for (const u of CURRICULUM_UNITS) {
        for (const l of u.lessons) {
          const lessonUuid = lessonIdMap.get(l.id);
          if (!lessonUuid) continue;
          for (let i = 0; i < l.exercises.length; i++) {
            const ex = l.exercises[i];
            const order = i + 1;
            if (existingExSet.has(`${lessonUuid}:${order}`)) continue;
            const { data: insertedEx, error: exErr } = await adminClient.from("exercises").insert({
              lesson_id: lessonUuid,
              exercise_order: order,
              exercise_type: ex.type,
              prompt_en: ex.promptEn,
              prompt_tr: ex.promptTr || null,
              answer_key: ex.answerKey || null,
              explanation_en: ex.explanationEn || null,
              explanation_tr: ex.explanationTr || null,
              difficulty: Math.max(1, Math.min(5, ex.difficulty || 1)),
              assessment_criteria: {
                ...ex.assessmentCriteria ? { rubric: ex.assessmentCriteria } : {},
                ...ex.displayText ? { displayText: ex.displayText } : {},
                ...ex.audioText ? { audioText: ex.audioText } : {},
                ...ex.readingPassage ? { readingPassage: ex.readingPassage } : {},
                ...ex.wordsToOrder ? { wordsToOrder: ex.wordsToOrder } : {},
                ...ex.pairs ? { pairs: ex.pairs } : {}
              }
            }).select("id").single();
            if (exErr) throw exErr;
            seededExercises++;
            if (insertedEx?.id && Array.isArray(ex.options) && ex.options.length > 0) {
              const opts = ex.options.map((label, idx) => ({
                exercise_id: insertedEx.id,
                label,
                is_correct: label.trim().toLowerCase() === (ex.answerKey || "").trim().toLowerCase(),
                sort_order: idx
              }));
              const { error: optErr } = await adminClient.from("exercise_options").insert(opts);
              if (optErr) throw optErr;
              seededOptions += opts.length;
            }
          }
        }
      }
      const { error: achErr } = await adminClient.from("achievements").upsert(
        [
          { code: "ach_first_lesson", title_en: "First Step", title_tr: "\u0130lk Ad\u0131m", description_en: "Complete your first lesson.", description_tr: "\u0130lk dersini tamamla.", xp_bonus: 20 },
          { code: "ach_unit_master", title_en: "Steady Explorer", title_tr: "Kararl\u0131 Ka\u015Fif", description_en: "Complete 3 lessons.", description_tr: "3 ders tamamla.", xp_bonus: 50 },
          { code: "ach_word_collector", title_en: "Word Collector", title_tr: "Kelime Avc\u0131s\u0131", description_en: "Review 10 flashcards.", description_tr: "10 kelime kart\u0131n\u0131 tekrar et.", xp_bonus: 30 },
          { code: "ach_first_speak", title_en: "Voice Unlocked", title_tr: "Sesin Duyulsun", description_en: "Practice speaking with an AI teacher.", description_tr: "AI \xF6\u011Fretmen ile konu\u015Fma prati\u011Fi yap.", xp_bonus: 40 },
          { code: "ach_streak_3", title_en: "3-Day Rhythm", title_tr: "3 G\xFCnl\xFCk Ritim", description_en: "Maintain a 3-day learning streak.", description_tr: "3 g\xFCnl\xFCk \xF6\u011Frenme serisi yakala.", xp_bonus: 50 },
          { code: "ach_xp_250", title_en: "Momentum Builder", title_tr: "H\u0131z Kazanan", description_en: "Reach 250 total XP.", description_tr: "Toplam 250 XP puana ula\u015F.", xp_bonus: 60 }
        ],
        { onConflict: "code", ignoreDuplicates: true }
      );
      if (achErr) throw achErr;
      const { error: mErr } = await adminClient.from("daily_missions").upsert(
        [
          { code: "m_lesson_1", title_en: "Complete 1 lesson", title_tr: "1 dersi tamamla", target_value: 1, xp_reward: 20, mission_type: "lesson" },
          { code: "m_vocab_5", title_en: "Review 5 vocabulary cards", title_tr: "5 kelime kart\u0131 tekrar et", target_value: 5, xp_reward: 15, mission_type: "vocab" },
          { code: "m_speak_2", title_en: "Practice 2 speaking turns", title_tr: "2 konu\u015Fma prati\u011Fi yap", target_value: 2, xp_reward: 25, mission_type: "speaking" },
          { code: "m_xp_30", title_en: "Earn 30 XP today", title_tr: "Bug\xFCn 30 XP kazan", target_value: 30, xp_reward: 15, mission_type: "xp" }
        ],
        { onConflict: "code", ignoreDuplicates: true }
      );
      if (mErr) throw mErr;
      await writeAdminAuditLog({
        actorUserId: auth.userId,
        actorEmail: auth.email,
        action: "catalog.seed_full_curriculum",
        targetType: "catalog",
        targetId: "003_and_004_full_curriculum",
        details: {
          units: unitPayloads.length,
          lessons: lessonPayloads.length,
          vocabulary: vocabPayloads.length,
          seededExercises,
          seededOptions,
          idempotent: true
        },
        req
      });
      res.json({
        ok: true,
        messageTr: `Katalog ve tam m\xFCfredat y\xFCklendi (${unitPayloads.length} \xFCnite, ${lessonPayloads.length} ders, ${vocabPayloads.length} kelime, +${seededExercises} yeni soru, +${seededOptions} se\xE7enek). Mevcut veriler korundu.`
      });
    } catch (err) {
      const dbError = err && typeof err === "object" ? err : null;
      const errorMessage = err instanceof Error ? err.message : typeof dbError?.message === "string" ? dbError.message : "Unknown database error";
      const errorCode = typeof dbError?.code === "string" ? dbError.code : "SEED_FAILED";
      const errorDetails = typeof dbError?.details === "string" ? dbError.details : "";
      const errorHint = typeof dbError?.hint === "string" ? dbError.hint : "";
      const diagnostic = [errorMessage, errorDetails, errorHint].filter(Boolean).join(" | ");
      console.error("[admin.seed-catalog] failed", {
        code: errorCode,
        message: errorMessage,
        details: errorDetails || void 0,
        hint: errorHint || void 0
      });
      sendError(
        res,
        500,
        "SEED_FAILED",
        diagnostic,
        `M\xFCfredat y\xFCklenemedi: ${diagnostic}`
      );
    }
  }
);
var PARENT_CONSENT_DECLARATION_VERSION = "2026-12-30-v1";
var consentCodeCache = /* @__PURE__ */ new Map();
function parentalConsentEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.PARENTAL_CONSENT_FROM_EMAIL?.trim());
}
async function sendParentalConsentEmail(to, code) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.PARENTAL_CONSENT_FROM_EMAIL?.trim();
  if (!apiKey || !from) throw new Error("Parental consent email provider is not configured.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "\xD6\u011FrenGo Kids \u2013 Veli onay kodu",
      text: `\xD6\u011FrenGo Kids veli onay kodunuz: ${code}

Bu kod 15 dakika ge\xE7erlidir. Bu iste\u011Fi siz ba\u015Flatmad\u0131ysan\u0131z bu e-postay\u0131 dikkate almay\u0131n.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#14213d"><h2>\xD6\u011FrenGo Kids</h2><p>Veli onay i\u015Flemini tamamlamak i\xE7in a\u015Fa\u011F\u0131daki kodu uygulamaya girin:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px;padding:16px;background:#f1f5f9;border-radius:12px;text-align:center">${code}</p><p>Bu kod 15 dakika ge\xE7erlidir.</p><p style="font-size:12px;color:#64748b">Bu iste\u011Fi siz ba\u015Flatmad\u0131ysan\u0131z bu e-postay\u0131 dikkate almay\u0131n.</p></div>`
    }),
    signal: AbortSignal.timeout(1e4)
  });
  if (!response.ok) {
    console.error(`[parental-consent] Resend delivery failed with HTTP ${response.status}.`);
    throw new Error("Parental consent email delivery failed.");
  }
}
function blockParentalConsentWithoutEmailDelivery(res) {
  if (!IS_PROD) return false;
  if (parentalConsentEmailConfigured()) return false;
  sendError(
    res,
    503,
    "PARENTAL_EMAIL_NOT_CONFIGURED",
    "Parental consent email delivery is not configured on this server.",
    "Veli onay e-postas\u0131 g\xF6nderimi hen\xFCz yap\u0131land\u0131r\u0131lmad\u0131. L\xFCtfen daha sonra tekrar deneyin."
  );
  return true;
}
app.post("/api/auth/parental-consent/request", requireAuth, async (req, res) => {
  const auth = req.auth;
  res.setHeader("Cache-Control", "no-store");
  if (blockParentalConsentWithoutEmailDelivery(res)) return;
  const ipLimit = checkWindowRate(parentalConsentIpBurstMap, hashIp(req.ip || "unknown"), 5);
  if (!ipLimit.allowed) {
    res.setHeader("Retry-After", String(ipLimit.retryAfterSec));
    sendError(res, 429, "PARENTAL_CONSENT_IP_RATE_LIMITED", "Too many parental consent requests from this network.", "Bu a\u011Fdan \xE7ok fazla veli onay iste\u011Fi g\xF6nderildi. L\xFCtfen bekleyin.");
    return;
  }
  const requestLimit = checkWindowRate(userBurstMap, `${auth.userId}:parental-consent-request`, 3);
  if (!requestLimit.allowed) {
    res.setHeader("Retry-After", String(requestLimit.retryAfterSec));
    sendError(res, 429, "PARENTAL_CONSENT_RATE_LIMITED", "Too many parental consent requests.", "\xC7ok fazla veli onay iste\u011Fi g\xF6nderildi. L\xFCtfen bekleyin.");
    return;
  }
  if (IS_PROD && (!supabaseAdmin || auth.authMode !== "supabase")) {
    sendError(
      res,
      503,
      "PARENTAL_CONSENT_STORAGE_NOT_CONFIGURED",
      "Persistent parental consent storage is not configured.",
      "Veli onay kay\u0131t alan\u0131 hen\xFCz yap\u0131land\u0131r\u0131lmad\u0131. L\xFCtfen daha sonra tekrar deneyin."
    );
    return;
  }
  const parentEmail = sanitizeText(req.body?.parentEmail, 254).toLowerCase();
  if (req.body?.declarationAccepted !== true) {
    sendError(res, 400, "PARENT_DECLARATION_REQUIRED", "An explicit parent or legal guardian declaration is required.", "Devam etmek i\xE7in ebeveyn veya yasal vasi oldu\u011Funuzu ve veli beyan\u0131n\u0131 kabul etti\u011Finizi onaylamal\u0131s\u0131n\u0131z.");
    return;
  }
  if (!isValidEmail(parentEmail)) {
    sendError(res, 400, "INVALID_PARENT_EMAIL", "Please enter a valid parent email address.", "L\xFCtfen ge\xE7erli bir ebeveyn e-posta adresi girin.");
    return;
  }
  const code = String(crypto.randomInt(1e5, 1e6));
  const codeHash = crypto.createHash("sha256").update(`${SESSION_SECRET}:${auth.userId}:${code}`).digest("hex");
  const expiresAtMs = Date.now() + 15 * 6e4;
  const expiresAtIso = new Date(expiresAtMs).toISOString();
  const declarationAt = (/* @__PURE__ */ new Date()).toISOString();
  if (supabaseAdmin && auth.authMode === "supabase") {
    const up006 = await supabaseAdmin.from("parental_controls").upsert(
      {
        user_id: auth.userId,
        parent_email: parentEmail,
        consent_verified: false,
        consent_token_hash: codeHash,
        consent_code_expires_at: expiresAtIso,
        consent_requested_at: declarationAt,
        parent_consent_declaration_at: declarationAt,
        parent_consent_declaration_version: PARENT_CONSENT_DECLARATION_VERSION
      },
      { onConflict: "user_id" }
    );
    if (up006.error) {
      if (up006.error.code === "PGRST204" && !IS_PROD) {
        const fallback = await supabaseAdmin.from("parental_controls").upsert(
          { user_id: auth.userId, parent_email: parentEmail, consent_verified: false, parent_consent_declaration_at: declarationAt, parent_consent_declaration_version: PARENT_CONSENT_DECLARATION_VERSION },
          { onConflict: "user_id" }
        );
        if (fallback.error) {
          sendError(res, 503, "PARENTAL_CONSENT_STORAGE_FAILED", "Could not save parental consent request.", "Veli onay iste\u011Fi kaydedilemedi.");
          return;
        }
        consentCodeCache.set(auth.userId, { email: parentEmail, codeHash, expiresAt: expiresAtMs, declarationAt, declarationVersion: PARENT_CONSENT_DECLARATION_VERSION });
      } else {
        sendError(res, 503, "PARENTAL_CONSENT_STORAGE_FAILED", "Could not save parental consent request.", "Veli onay iste\u011Fi kaydedilemedi.");
        return;
      }
    }
  } else {
    consentCodeCache.set(auth.userId, { email: parentEmail, codeHash, expiresAt: expiresAtMs, declarationAt, declarationVersion: PARENT_CONSENT_DECLARATION_VERSION });
  }
  if (IS_PROD) {
    try {
      await sendParentalConsentEmail(parentEmail, code);
    } catch {
      const cleanup = await supabaseAdmin.from("parental_controls").update({ consent_token_hash: null, consent_code_expires_at: null }).eq("user_id", auth.userId).eq("consent_token_hash", codeHash).eq("consent_code_expires_at", expiresAtIso);
      if (cleanup.error) {
        console.error("[parental-consent] Failed to clear an undelivered verification code.");
      }
      sendError(
        res,
        502,
        "PARENTAL_EMAIL_DELIVERY_FAILED",
        "Parental consent email could not be delivered.",
        "Veli onay e-postas\u0131 g\xF6nderilemedi. L\xFCtfen daha sonra tekrar deneyin."
      );
      return;
    }
  }
  if (supabaseAdmin && auth.authMode === "supabase") {
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "parental.consent_code_requested",
      targetType: "user",
      targetId: auth.userId,
      details: { deliveryProvider: IS_PROD ? "resend" : "development_preview" },
      req
    });
  }
  res.json({
    ok: true,
    parentEmail,
    expiresAt: expiresAtIso,
    devPreviewCode: !IS_PROD ? code : void 0,
    messageTr: !IS_PROD ? `6 haneli \xF6nizleme do\u011Frulama kodu olu\u015Fturuldu (${code}).` : "Veli onay e-postas\u0131 g\xF6nderim sa\u011Flay\u0131c\u0131s\u0131 taraf\u0131ndan kabul edildi."
  });
});
app.post("/api/auth/parental-consent/verify", requireAuth, async (req, res) => {
  const auth = req.auth;
  res.setHeader("Cache-Control", "no-store");
  if (blockParentalConsentWithoutEmailDelivery(res)) return;
  const verifyLimit = checkWindowRate(userBurstMap, `${auth.userId}:parental-consent-verify`, 5);
  if (!verifyLimit.allowed) {
    res.setHeader("Retry-After", String(verifyLimit.retryAfterSec));
    sendError(res, 429, "PARENTAL_CONSENT_RATE_LIMITED", "Too many parental consent verification attempts.", "\xC7ok fazla do\u011Frulama denemesi yap\u0131ld\u0131. L\xFCtfen bekleyin.");
    return;
  }
  if (IS_PROD && (!supabaseAdmin || auth.authMode !== "supabase")) {
    sendError(
      res,
      503,
      "PARENTAL_CONSENT_STORAGE_NOT_CONFIGURED",
      "Persistent parental consent storage is not configured.",
      "Veli onay kay\u0131t alan\u0131 hen\xFCz yap\u0131land\u0131r\u0131lmad\u0131. L\xFCtfen daha sonra tekrar deneyin."
    );
    return;
  }
  const code = sanitizeText(req.body?.code, 12).replace(/\D/g, "");
  if (code.length !== 6) {
    sendError(res, 400, "INVALID_CODE", "Enter the 6-digit verification code.", "6 haneli do\u011Frulama kodunu girin.");
    return;
  }
  let expectedHash = "";
  let expiresAtMs = 0;
  let declarationAt = "";
  if (supabaseAdmin && auth.authMode === "supabase") {
    const { data: row, error } = await supabaseAdmin.from("parental_controls").select("consent_token_hash, consent_code_expires_at, parent_consent_declaration_at, parent_consent_declaration_version").eq("user_id", auth.userId).maybeSingle();
    if (error && IS_PROD) {
      sendError(res, 503, "PARENTAL_CONSENT_STORAGE_FAILED", "Could not read parental consent request.", "Veli onay kayd\u0131 okunamad\u0131.");
      return;
    }
    if (row?.consent_token_hash && row.parent_consent_declaration_at && row.parent_consent_declaration_version) {
      expectedHash = row.consent_token_hash;
      expiresAtMs = row.consent_code_expires_at ? Date.parse(row.consent_code_expires_at) : 0;
      declarationAt = row.parent_consent_declaration_at;
    }
  }
  if (!expectedHash && !IS_PROD) {
    const cached = consentCodeCache.get(auth.userId);
    if (cached) {
      expectedHash = cached.codeHash;
      expiresAtMs = cached.expiresAt;
    }
  }
  if (!expectedHash || !expiresAtMs || Date.now() > expiresAtMs) {
    sendError(res, 400, "CODE_EXPIRED", "Verification code expired or not requested.", "Do\u011Frulama kodunun s\xFCresi dolmu\u015F veya kod istenmemi\u015F.");
    return;
  }
  const candidateHash = crypto.createHash("sha256").update(`${SESSION_SECRET}:${auth.userId}:${code}`).digest("hex");
  const a = Buffer.from(candidateHash, "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    sendError(res, 400, "CODE_MISMATCH", "Verification code does not match.", "Do\u011Frulama kodu e\u015Fle\u015Fmedi.");
    return;
  }
  if (supabaseAdmin && auth.authMode === "supabase") {
    const verifiedAt = (/* @__PURE__ */ new Date()).toISOString();
    const consume = await supabaseAdmin.from("parental_controls").update({
      consent_verified: true,
      consent_verified_at: verifiedAt,
      parent_consent_declaration_at: declarationAt || verifiedAt,
      consent_token_hash: null,
      consent_code_expires_at: null
    }).eq("user_id", auth.userId).eq("consent_token_hash", expectedHash).gt("consent_code_expires_at", verifiedAt).select("user_id").maybeSingle();
    if (consume.error) {
      if (consume.error.code === "PGRST204" && !IS_PROD) {
        const fallback = await supabaseAdmin.from("parental_controls").upsert(
          { user_id: auth.userId, consent_verified: true, consent_verified_at: verifiedAt },
          { onConflict: "user_id" }
        );
        if (fallback.error) {
          sendError(res, 503, "PARENTAL_CONSENT_STORAGE_FAILED", "Could not save parental consent verification.", "Veli onay do\u011Frulamas\u0131 kaydedilemedi.");
          return;
        }
      } else {
        sendError(res, 503, "PARENTAL_CONSENT_STORAGE_FAILED", "Could not save parental consent verification.", "Veli onay do\u011Frulamas\u0131 kaydedilemedi.");
        return;
      }
    } else if (!consume.data) {
      sendError(res, 400, "CODE_EXPIRED_OR_USED", "Verification code has expired or was already used.", "Do\u011Frulama kodunun s\xFCresi dolmu\u015F veya daha \xF6nce kullan\u0131lm\u0131\u015F.");
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "parental.consent_code_verified",
      targetType: "user",
      targetId: auth.userId,
      req
    });
  } else {
    const header = req.headers.authorization || "";
    const match = /^Bearer\s+(.+)$/i.exec(header);
    const verified = match ? verifySignedToken(match[1].trim()) : null;
    const sess = verified ? previewSessions.get(verified.sid) : null;
    if (sess) sess.consentVerified = true;
  }
  consentCodeCache.delete(auth.userId);
  res.json({ ok: true, consentVerified: true });
});
app.get("/api/billing/status", requireAuth, async (req, res) => {
  const auth = req.auth;
  let tier = auth.tier || "free";
  let status = "active";
  let provider = "none";
  let trialEndsAt = null;
  let currentPeriodEnd = null;
  let cancelAtPeriodEnd = false;
  let trialEligible = true;
  if (supabaseAdmin && auth.authMode === "supabase") {
    const [subRes, trialEvtRes] = await Promise.all([
      supabaseAdmin.from("subscriptions").select("tier, status, billing_provider, trial_ends_at, current_period_end, cancel_at_period_end").eq("user_id", auth.userId).maybeSingle(),
      supabaseAdmin.from("billing_events").select("id").eq("external_event_id", `trial:${auth.userId}`).maybeSingle()
    ]);
    if (subRes.error && subRes.error.code === "PGRST204") {
      const legacy = await supabaseAdmin.from("subscriptions").select("tier, status, billing_provider, current_period_end").eq("user_id", auth.userId).maybeSingle();
      if (legacy.data) {
        tier = legacy.data.tier || "free";
        status = legacy.data.status || "active";
        provider = legacy.data.billing_provider || "none";
        currentPeriodEnd = legacy.data.current_period_end || null;
      }
    } else if (subRes.data) {
      tier = subRes.data.tier || "free";
      status = subRes.data.status || "active";
      provider = subRes.data.billing_provider || "none";
      trialEndsAt = subRes.data.trial_ends_at || null;
      currentPeriodEnd = subRes.data.current_period_end || null;
      cancelAtPeriodEnd = Boolean(subRes.data.cancel_at_period_end);
    }
    if (!trialEvtRes.error && trialEvtRes.data?.id) trialEligible = false;
    if (tier !== "free") trialEligible = false;
  }
  res.json({
    tier,
    status,
    provider,
    stripeConfigured: STRIPE_CONFIGURED,
    trialEndsAt,
    currentPeriodEnd,
    cancelAtPeriodEnd,
    trialEligible
  });
});
app.post("/api/billing/start-trial", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  if (auth.authMode !== "supabase") {
    sendError(res, 403, "SUPABASE_AUTH_REQUIRED", "Sign in with Supabase to start a free trial.", "\xDCcretsiz deneme ba\u015Flatmak i\xE7in giri\u015F yap\u0131n.");
    return;
  }
  const trialEventKey = `trial:${auth.userId}`;
  const { data: prior } = await adminClient.from("billing_events").select("id").eq("external_event_id", trialEventKey).maybeSingle();
  if (prior?.id) {
    sendError(res, 409, "TRIAL_ALREADY_USED", "Free trial has already been used for this account.", "Bu hesap i\xE7in 7 g\xFCnl\xFCk \xFCcretsiz deneme daha \xF6nce kullan\u0131lm\u0131\u015F.");
    return;
  }
  const endsAt = new Date(Date.now() + 7 * 864e5).toISOString();
  const upSub = await adminClient.from("subscriptions").upsert(
    {
      user_id: auth.userId,
      tier: "plus",
      status: "trialing",
      billing_provider: "stripe",
      trial_ends_at: endsAt,
      current_period_end: endsAt,
      cancel_at_period_end: true
    },
    { onConflict: "user_id" }
  );
  if (upSub.error && upSub.error.code === "PGRST204") {
    await adminClient.from("subscriptions").upsert(
      {
        user_id: auth.userId,
        tier: "plus",
        status: "trialing",
        billing_provider: "stripe",
        current_period_end: endsAt
      },
      { onConflict: "user_id" }
    );
  }
  await adminClient.from("billing_events").insert({
    user_id: auth.userId,
    provider: "trial",
    external_event_id: trialEventKey,
    event_type: "trial.started",
    tier: "plus",
    amount_cents: 0,
    currency: "USD",
    payload: { trialEndsAt: endsAt }
  });
  res.json({ ok: true, tier: "plus", status: "trialing", trialEndsAt: endsAt });
});
app.post("/api/billing/checkout-session", requireAuth, async (req, res) => {
  const auth = req.auth;
  const plan = req.body?.plan === "pro" ? "pro" : "plus";
  const priceId = plan === "pro" ? STRIPE_PRICE_PRO_MONTHLY : STRIPE_PRICE_PLUS_MONTHLY;
  if (!STRIPE_SECRET_KEY || !priceId) {
    sendError(
      res,
      503,
      "STRIPE_NOT_CONFIGURED",
      "Stripe secret key or price ID is not configured on the server.",
      "Canl\u0131 \xF6deme i\xE7in sunucuda STRIPE_SECRET_KEY ve plan fiyat kimli\u011Fi tan\u0131mlanmal\u0131d\u0131r."
    );
    return;
  }
  const origin = PUBLIC_APP_URL || `${req.protocol}://${req.get("host") || "localhost:3000"}`;
  const body = new URLSearchParams({
    mode: "subscription",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": "1",
    client_reference_id: auth.userId,
    customer_email: auth.email || "",
    "metadata[user_id]": auth.userId,
    "metadata[tier]": plan,
    "subscription_data[metadata][user_id]": auth.userId,
    "subscription_data[metadata][tier]": plan,
    success_url: `${origin}/?billing=success&plan=${plan}`,
    cancel_url: `${origin}/?billing=cancelled`
  });
  const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: body.toString()
  });
  const stripeJson = await stripeRes.json();
  if (!stripeRes.ok || !stripeJson.url) {
    sendError(
      res,
      502,
      "STRIPE_SESSION_FAILED",
      stripeJson.error?.message || "Could not create Stripe checkout session.",
      "Stripe \xF6deme oturumu ba\u015Flat\u0131lamad\u0131."
    );
    return;
  }
  res.json({ ok: true, url: stripeJson.url });
});
app.get("/api/social/league", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  const { data: callerParental } = await adminClient.from("parental_controls").select("hide_public_leaderboards").eq("user_id", auth.userId).maybeSingle();
  if (callerParental?.hide_public_leaderboards) {
    res.json({
      ok: true,
      leagueHiddenByParentalControl: true,
      leagueTier: "bronze",
      userRank: null,
      standings: []
    });
    return;
  }
  const weekAgoIso = new Date(Date.now() - 7 * 864e5).toISOString();
  const [profilesRes, streaksRes, xpEventsRes, hiddenRes] = await Promise.all([
    adminClient.from("user_profiles").select("user_id, display_name, total_xp, current_cefr_level, age_group").limit(200),
    adminClient.from("daily_streaks").select("user_id, current_streak").limit(200),
    adminClient.from("xp_events").select("user_id, xp_amount").gte("created_at", weekAgoIso).limit(2e3),
    adminClient.from("parental_controls").select("user_id, hide_public_leaderboards").eq("hide_public_leaderboards", true)
  ]);
  const hiddenSet = new Set((hiddenRes.data || []).map((r) => r.user_id));
  const streakMap = new Map((streaksRes.data || []).map((s) => [s.user_id, Number(s.current_streak) || 0]));
  const weeklyMap = /* @__PURE__ */ new Map();
  for (const evt of xpEventsRes.data || []) {
    const uid = evt.user_id;
    weeklyMap.set(uid, (weeklyMap.get(uid) || 0) + (Number(evt.xp_amount) || 0));
  }
  const rows = (profilesRes.data || []).filter((p) => !hiddenSet.has(p.user_id)).map((p) => {
    const uid = p.user_id;
    const rawName = sanitizeText(p.display_name, 50) || "Ka\u015Fif";
    const weeklyXp = weeklyMap.get(uid) || 0;
    const totalXp = Number(p.total_xp) || 0;
    return {
      userId: uid,
      displayName: uid === auth.userId ? rawName : rawName.split(" ")[0].slice(0, 14),
      cefrLevel: p.current_cefr_level || "A1",
      weeklyXp,
      totalXp,
      streak: streakMap.get(uid) || 0,
      isCurrentUser: uid === auth.userId
    };
  }).sort((a, b) => b.weeklyXp !== a.weeklyXp ? b.weeklyXp - a.weeklyXp : b.totalXp - a.totalXp).slice(0, 25).map((r, idx) => ({ ...r, rank: idx + 1 }));
  const callerEntry = rows.find((r) => r.isCurrentUser);
  const callerWeekly = callerEntry?.weeklyXp ?? (weeklyMap.get(auth.userId) || 0);
  const leagueTier = callerWeekly >= 400 ? "diamond" : callerWeekly >= 180 ? "gold" : callerWeekly >= 60 ? "silver" : "bronze";
  res.json({
    ok: true,
    leagueHiddenByParentalControl: false,
    leagueTier,
    userRank: callerEntry?.rank || null,
    standings: rows
  });
});
app.get("/api/social/referral", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  const existing = await adminClient.from("referral_codes").select("code, redeemed_count, created_at").eq("user_id", auth.userId).maybeSingle();
  if (existing.error?.code === "PGRST205") {
    res.json({ ok: true, migration006Required: true, code: null, redeemedCount: 0, alreadyRedeemedByMe: false });
    return;
  }
  let code = existing.data?.code;
  let redeemedCount = Number(existing.data?.redeemed_count) || 0;
  if (!code) {
    const randSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    code = `OGR-${randSuffix}`;
    const ins = await adminClient.from("referral_codes").upsert({ user_id: auth.userId, code, redeemed_count: 0 }, { onConflict: "user_id" }).select("code, redeemed_count").single();
    if (!ins.error && ins.data) {
      code = ins.data.code;
      redeemedCount = Number(ins.data.redeemed_count) || 0;
    }
  }
  const { data: myRedeem } = await adminClient.from("referral_redemptions").select("id, code").eq("referred_user_id", auth.userId).maybeSingle();
  res.json({
    ok: true,
    migration006Required: false,
    code,
    redeemedCount,
    alreadyRedeemedByMe: Boolean(myRedeem?.id)
  });
});
app.post("/api/social/referral/redeem", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  const code = sanitizeText(req.body?.code, 24).toUpperCase();
  if (!/^OGR-[A-Z0-9]{4,12}$/.test(code)) {
    sendError(res, 400, "INVALID_REFERRAL_CODE", "Invalid invitation code format.", "Davet kodu format\u0131 ge\xE7ersiz (\xF6rn: OGR-1A2B3C).");
    return;
  }
  const { data: refRow, error: refErr } = await adminClient.from("referral_codes").select("user_id, code, redeemed_count").eq("code", code).maybeSingle();
  if (refErr?.code === "PGRST205") {
    sendError(res, 503, "MIGRATION_006_REQUIRED", "Run migration 006 first.", "Davet sistemi i\xE7in 006 migration uygulanmal\u0131d\u0131r.");
    return;
  }
  if (!refRow?.user_id) {
    sendError(res, 404, "REFERRAL_NOT_FOUND", "Invitation code not found.", "Bu davet kodu bulunamad\u0131.");
    return;
  }
  if (refRow.user_id === auth.userId) {
    sendError(res, 400, "SELF_REFERRAL_FORBIDDEN", "You cannot redeem your own code.", "Kendi davet kodunuzu kullanamazs\u0131n\u0131z.");
    return;
  }
  const { error: redErr } = await adminClient.from("referral_redemptions").insert({
    referrer_user_id: refRow.user_id,
    referred_user_id: auth.userId,
    code,
    reward_granted: true
  });
  if (redErr) {
    if (redErr.code === "23505") {
      sendError(res, 409, "ALREADY_REDEEMED", "You have already redeemed a referral code.", "Daha \xF6nce bir davet kodu kulland\u0131n\u0131z.");
      return;
    }
    sendError(res, 500, "REFERRAL_FAILED", redErr.message, "Davet kodu uygulanamad\u0131.");
    return;
  }
  const [mine, friend] = await Promise.all([
    awardXpServerSide(adminClient, {
      userId: auth.userId,
      sourceType: "referral_bonus",
      sourceId: `redeem:${code}`,
      xpAmount: 50,
      idempotencyKey: `ref_in:${auth.userId}`,
      metadata: { code, role: "referred" }
    }),
    awardXpServerSide(adminClient, {
      userId: refRow.user_id,
      sourceType: "referral_bonus",
      sourceId: `invite:${auth.userId}`,
      xpAmount: 50,
      idempotencyKey: `ref_out:${refRow.user_id}:${auth.userId}`,
      metadata: { code, role: "referrer", referredUserId: auth.userId }
    }),
    adminClient.from("referral_codes").update({ redeemed_count: (Number(refRow.redeemed_count) || 0) + 1 }).eq("user_id", refRow.user_id)
  ]);
  const snapshot = await buildAuthoritativeLearningState(adminClient, auth.userId);
  res.json({
    ok: true,
    xpAwarded: mine.xpAwarded,
    referrerXpAwarded: friend.xpAwarded,
    state: snapshot
  });
});
app.get("/api/classrooms/my", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  const { data: memberships, error: memErr } = await adminClient.from("classroom_members").select("classroom_id, member_role, joined_at").eq("user_id", auth.userId);
  if (memErr?.code === "PGRST205") {
    res.json({ ok: true, migration006Required: true, classrooms: [] });
    return;
  }
  const roomIds = (memberships || []).map((m) => m.classroom_id);
  if (roomIds.length === 0) {
    res.json({ ok: true, migration006Required: false, classrooms: [] });
    return;
  }
  const [roomsRes, assignRes] = await Promise.all([
    adminClient.from("classrooms").select("*").in("id", roomIds).eq("is_active", true),
    adminClient.from("classroom_assignments").select("*").in("classroom_id", roomIds).order("created_at", { ascending: false })
  ]);
  const assignMap = /* @__PURE__ */ new Map();
  for (const a of assignRes.data || []) {
    const cid = a.classroom_id;
    const arr = assignMap.get(cid) || [];
    arr.push({
      id: a.id,
      title: a.title,
      unitSlug: a.unit_slug,
      targetXp: a.target_xp,
      dueDate: a.due_date
    });
    assignMap.set(cid, arr);
  }
  const classrooms = (roomsRes.data || []).map((r) => ({
    id: r.id,
    schoolName: r.school_name,
    className: r.class_name,
    joinCode: r.join_code,
    cefrLevel: r.cefr_level,
    seatLimit: r.seat_limit,
    assignments: assignMap.get(r.id) || []
  }));
  res.json({ ok: true, migration006Required: false, classrooms });
});
app.post("/api/classrooms/join", requireAuth, async (req, res) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth;
  const joinCode = sanitizeText(req.body?.joinCode, 16).toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if (joinCode.length < 4) {
    sendError(res, 400, "INVALID_JOIN_CODE", "Enter a valid classroom join code.", "Ge\xE7erli bir s\u0131n\u0131f kat\u0131l\u0131m kodu girin.");
    return;
  }
  const { data: room, error: roomErr } = await adminClient.from("classrooms").select("id, school_name, class_name, seat_limit, is_active").eq("join_code", joinCode).maybeSingle();
  if (roomErr?.code === "PGRST205") {
    sendError(res, 503, "MIGRATION_006_REQUIRED", "Run migration 006 first.", "S\u0131n\u0131f mod\xFCl\xFC i\xE7in 006 migration uygulanmal\u0131d\u0131r.");
    return;
  }
  if (!room || !room.is_active) {
    sendError(res, 404, "CLASSROOM_NOT_FOUND", "Classroom code not found or inactive.", "S\u0131n\u0131f kodu bulunamad\u0131 veya aktif de\u011Fil.");
    return;
  }
  const { count } = await adminClient.from("classroom_members").select("id", { count: "exact", head: true }).eq("classroom_id", room.id);
  if ((count || 0) >= (Number(room.seat_limit) || 40)) {
    sendError(res, 409, "CLASSROOM_FULL", "This classroom has reached its seat limit.", "Bu s\u0131n\u0131f\u0131n kontenjan\u0131 dolmu\u015Ftur.");
    return;
  }
  const { error: joinErr } = await adminClient.from("classroom_members").upsert({ classroom_id: room.id, user_id: auth.userId, member_role: "student" }, { onConflict: "classroom_id,user_id" });
  if (joinErr) {
    sendError(res, 500, "JOIN_FAILED", joinErr.message, "S\u0131n\u0131fa kat\u0131l\u0131namad\u0131.");
    return;
  }
  res.json({ ok: true, classroomId: room.id, schoolName: room.school_name, className: room.class_name });
});
app.get(
  "/api/admin/classrooms",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (_req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const { data: rooms, error } = await adminClient.from("classrooms").select("*").order("created_at", { ascending: false }).limit(50);
    if (error?.code === "PGRST205") {
      res.json({ ok: true, migration006Required: true, classrooms: [] });
      return;
    }
    if (error) {
      sendError(res, 500, "DB_ERROR", error.message, "S\u0131n\u0131flar y\xFCklenemedi.");
      return;
    }
    const ids = (rooms || []).map((r) => r.id);
    const [membersRes, assignRes] = ids.length ? await Promise.all([
      adminClient.from("classroom_members").select("classroom_id").in("classroom_id", ids),
      adminClient.from("classroom_assignments").select("*").in("classroom_id", ids).order("created_at", { ascending: false })
    ]) : [{ data: [] }, { data: [] }];
    const memberCount = /* @__PURE__ */ new Map();
    for (const m of membersRes.data || []) {
      const cid = m.classroom_id;
      memberCount.set(cid, (memberCount.get(cid) || 0) + 1);
    }
    const assignMap = /* @__PURE__ */ new Map();
    for (const a of assignRes.data || []) {
      const cid = a.classroom_id;
      const arr = assignMap.get(cid) || [];
      arr.push({
        id: a.id,
        title: a.title,
        unitSlug: a.unit_slug,
        targetXp: a.target_xp,
        dueDate: a.due_date
      });
      assignMap.set(cid, arr);
    }
    res.json({
      ok: true,
      migration006Required: false,
      classrooms: (rooms || []).map((r) => ({
        id: r.id,
        schoolName: r.school_name,
        className: r.class_name,
        joinCode: r.join_code,
        cefrLevel: r.cefr_level,
        seatLimit: r.seat_limit,
        memberCount: memberCount.get(r.id) || 0,
        assignments: assignMap.get(r.id) || []
      }))
    });
  }
);
app.post(
  "/api/admin/classrooms",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const schoolName = sanitizeText(req.body?.schoolName, 120);
    const className = sanitizeText(req.body?.className, 120);
    const cefrLevel = sanitizeCefrLevel(req.body?.cefrLevel);
    const seatLimit = Math.max(5, Math.min(500, Number(req.body?.seatLimit) || 40));
    if (schoolName.length < 2 || className.length < 2) {
      sendError(res, 400, "INVALID_CLASSROOM", "School name and class name are required.", "Okul ad\u0131 ve s\u0131n\u0131f ad\u0131 zorunludur.");
      return;
    }
    const joinCode = `CLS-${crypto.randomBytes(2).toString("hex").toUpperCase()}${crypto.randomInt(10, 99)}`;
    const { data, error } = await adminClient.from("classrooms").insert({
      owner_user_id: auth.userId,
      school_name: schoolName,
      class_name: className,
      join_code: joinCode,
      cefr_level: cefrLevel,
      seat_limit: seatLimit
    }).select("*").single();
    if (error?.code === "PGRST205") {
      sendError(res, 503, "MIGRATION_006_REQUIRED", "Run migration 006 first.", "S\u0131n\u0131f olu\u015Fturmak i\xE7in 006 migration uygulanmal\u0131d\u0131r.");
      return;
    }
    if (error) {
      sendError(res, 500, "CREATE_FAILED", error.message, "S\u0131n\u0131f olu\u015Fturulamad\u0131.");
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: "classroom.created",
      targetType: "classroom",
      targetId: data.id,
      details: { schoolName, className, joinCode, cefrLevel },
      req
    });
    res.json({ ok: true, classroom: data });
  }
);
app.post(
  "/api/admin/classrooms/:id/assignments",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const classroomId = sanitizeText(req.params.id, 64);
    const title = sanitizeText(req.body?.title, 140);
    const unitSlug = sanitizeText(req.body?.unitSlug, 80) || null;
    const targetXp = Math.max(10, Math.min(1e3, Number(req.body?.targetXp) || 50));
    const dueDate = sanitizeText(req.body?.dueDate, 20) || null;
    if (!isUuid(classroomId) || title.length < 2) {
      sendError(res, 400, "INVALID_ASSIGNMENT", "Classroom ID and assignment title required.", "S\u0131n\u0131f ve \xF6dev ba\u015Fl\u0131\u011F\u0131 zorunludur.");
      return;
    }
    const { data, error } = await adminClient.from("classroom_assignments").insert({
      classroom_id: classroomId,
      title,
      unit_slug: unitSlug,
      target_xp: targetXp,
      due_date: dueDate,
      created_by: auth.userId
    }).select("*").single();
    if (error) {
      sendError(res, 500, "ASSIGNMENT_FAILED", error.message, "S\u0131n\u0131f \xF6devi olu\u015Fturulamad\u0131.");
      return;
    }
    res.json({ ok: true, assignment: data });
  }
);
var ALLOWED_TELEMETRY_EVENTS = /* @__PURE__ */ new Set([
  "onboarding_completed",
  "first_lesson_started",
  "lesson_completed",
  "speaking_practiced",
  "paywall_viewed",
  "trial_started",
  "checkout_clicked",
  "referral_shared",
  "referral_redeemed",
  "pwa_installed",
  "classroom_joined"
]);
app.post("/api/telemetry/event", async (req, res) => {
  const eventName = sanitizeText(req.body?.eventName, 80);
  if (!ALLOWED_TELEMETRY_EVENTS.has(eventName)) {
    res.json({ ok: false, ignored: true });
    return;
  }
  if (!supabaseAdmin) {
    res.json({ ok: true, persisted: false });
    return;
  }
  let userId = null;
  const header = req.headers.authorization || "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (match && SUPABASE_CONFIGURED) {
    const authCtx = await verifySupabaseJwt(match[1].trim());
    if (authCtx?.userId && isUuid(authCtx.userId)) userId = authCtx.userId;
  }
  const anonymousId = sanitizeText(req.body?.anonymousId, 64) || null;
  const properties = req.body?.properties && typeof req.body.properties === "object" ? req.body.properties : {};
  await supabaseAdmin.from("product_events").insert({
    user_id: userId,
    anonymous_id: anonymousId,
    event_name: eventName,
    properties
  });
  res.json({ ok: true, persisted: true });
});
app.get(
  "/api/admin/investor-metrics",
  requireAuth,
  requireRole(["admin"]),
  async (_req, res) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const todayStr = getUtcDateStr();
    const sevenDaysAgo = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
    const [
      totalLearnersRes,
      onboardedRes,
      lessonLearnersRes,
      dauRes,
      wauRes,
      mauRes,
      subsRes,
      ttsCacheRes,
      referralsRes,
      classroomsRes,
      eventsRes
    ] = await Promise.all([
      adminClient.from("users").select("id", { count: "exact", head: true }).eq("role", "learner"),
      adminClient.from("user_profiles").select("user_id", { count: "exact", head: true }).eq("onboarding_completed", true),
      adminClient.from("user_progress").select("user_id").eq("status", "completed"),
      adminClient.from("daily_streaks").select("user_id", { count: "exact", head: true }).eq("last_active_date", todayStr),
      adminClient.from("daily_streaks").select("user_id", { count: "exact", head: true }).gte("last_active_date", sevenDaysAgo),
      adminClient.from("daily_streaks").select("user_id", { count: "exact", head: true }).gte("last_active_date", thirtyDaysAgo),
      adminClient.from("subscriptions").select("tier, status"),
      adminClient.from("tts_audio_cache").select("hit_count"),
      adminClient.from("referral_redemptions").select("id", { count: "exact", head: true }),
      adminClient.from("classrooms").select("id", { count: "exact", head: true }),
      adminClient.from("product_events").select("event_name").gte("created_at", new Date(Date.now() - 30 * 864e5).toISOString())
    ]);
    const totalLearners = totalLearnersRes.count || 0;
    const onboardedCount = onboardedRes.count || 0;
    const uniqueLessonCompleters = new Set((lessonLearnersRes.data || []).map((r) => r.user_id)).size;
    const subRows = subsRes.data || [];
    const activeTrials = subRows.filter((s) => s.status === "trialing").length;
    const paidSubs = subRows.filter((s) => s.status === "active" && (s.tier === "plus" || s.tier === "pro")).length;
    const ttsEntries = ttsCacheRes.error ? [] : ttsCacheRes.data || [];
    const ttsHits = ttsEntries.reduce((acc, r) => acc + Math.max(0, (Number(r.hit_count) || 1) - 1), 0);
    const eventCounts = {};
    if (!eventsRes.error) {
      for (const e of eventsRes.data || []) {
        const name = e.event_name;
        eventCounts[name] = (eventCounts[name] || 0) + 1;
      }
    }
    const migration006Ready = !ttsCacheRes.error && !referralsRes.error && !classroomsRes.error && !eventsRes.error;
    res.json({
      ok: true,
      migration006Ready,
      kpis: {
        totalLearners,
        onboardedCount,
        uniqueLessonCompleters,
        dau: dauRes.count || 0,
        wau: wauRes.count || 0,
        mau: mauRes.count || 0,
        dauMauRatio: (mauRes.count || 0) > 0 ? Math.round((dauRes.count || 0) / (mauRes.count || 1) * 100) : 0,
        activationRate: totalLearners > 0 ? Math.round(uniqueLessonCompleters / totalLearners * 100) : 0,
        activeTrials,
        paidSubscriptions: paidSubs,
        paidConversionRate: totalLearners > 0 ? Number((paidSubs / totalLearners * 100).toFixed(1)) : 0,
        referralRedemptions: referralsRes.error ? 0 : referralsRes.count || 0,
        classroomsCount: classroomsRes.error ? 0 : classroomsRes.count || 0,
        ttsCachedPhrases: ttsEntries.length,
        ttsApiCallsSaved: ttsHits
      },
      eventCounts30d: eventCounts
    });
  }
);
app.post(
  "/api/admin/ai/generate-unit",
  requireAuth,
  requireRole(["admin", "content_editor"]),
  async (req, res) => {
    if (!getApiKeyOrFail(res)) return;
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth;
    const cefrLevel = sanitizeCefrLevel(req.body?.cefrLevel);
    const topic = sanitizeText(req.body?.topic, 160);
    const saveAsDraft = req.body?.saveAsDraft !== false;
    if (topic.length < 3) {
      sendError(res, 400, "INVALID_TOPIC", "Enter a topic at least 3 characters long.", "En az 3 karakterlik bir \xFCnite konusu girin.");
      return;
    }
    const prompt = `Create a structured ${cefrLevel} English learning unit for Turkish learners about: "${topic}".
Include 1 unit summary, 4 high-frequency vocabulary items with phonetic IPA and Turkish translations, and 2 short lessons (each with 2 interactive multiple_choice or fill_blank exercises, answer keys, 3 options each, and helpful Turkish explanations).
Keep English natural and Turkish idiomatic. Return valid JSON matching the schema.`;
    try {
      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: prompt,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              titleEn: { type: "string" },
              titleTr: { type: "string" },
              objectiveEn: { type: "string" },
              objectiveTr: { type: "string" },
              vocabulary: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    term: { type: "string" },
                    translationTr: { type: "string" },
                    phonetic: { type: "string" },
                    partOfSpeech: { type: "string" },
                    exampleEn: { type: "string" },
                    exampleTr: { type: "string" }
                  },
                  required: ["term", "translationTr", "phonetic", "partOfSpeech", "exampleEn", "exampleTr"]
                }
              },
              lessons: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    titleEn: { type: "string" },
                    titleTr: { type: "string" },
                    lessonType: { type: "string" },
                    xpReward: { type: "integer" },
                    exercises: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          type: { type: "string" },
                          promptEn: { type: "string" },
                          promptTr: { type: "string" },
                          answerKey: { type: "string" },
                          options: { type: "array", items: { type: "string" } },
                          explanationTr: { type: "string" }
                        },
                        required: ["type", "promptEn", "promptTr", "answerKey", "options", "explanationTr"]
                      }
                    }
                  },
                  required: ["titleEn", "titleTr", "lessonType", "xpReward", "exercises"]
                }
              }
            },
            required: ["titleEn", "titleTr", "objectiveEn", "objectiveTr", "vocabulary", "lessons"]
          }
        },
        store: false
      });
      const raw = extractInteractionText(interaction);
      if (!raw) {
        sendError(res, 502, "AI_EMPTY", "AI curriculum generator returned empty output.", "AI \xFCnite \xFCretici bo\u015F yan\u0131t d\xF6nd\xFCrd\xFC.");
        return;
      }
      const generated = JSON.parse(raw);
      let savedUnitId = null;
      if (saveAsDraft) {
        const courseSlug = cefrLevel === "Pre-A1" ? "english-pre-a1-core" : cefrLevel === "A2" ? "english-a2-preview" : "english-a1-core";
        const { data: courseRow } = await adminClient.from("courses").select("id").eq("slug", courseSlug).maybeSingle();
        if (courseRow?.id) {
          const { count: unitCount } = await adminClient.from("units").select("id", { count: "exact", head: true }).eq("course_id", courseRow.id);
          const unitSlug = `ai_${cefrLevel.toLowerCase()}_${crypto.randomBytes(3).toString("hex")}`;
          const { data: unitRow, error: uErr } = await adminClient.from("units").insert({
            course_id: courseRow.id,
            slug: unitSlug,
            unit_number: (unitCount || 0) + 1,
            title_en: sanitizeText(generated.titleEn, 160),
            title_tr: sanitizeText(generated.titleTr, 160),
            objective_en: sanitizeText(generated.objectiveEn, 300),
            objective_tr: sanitizeText(generated.objectiveTr, 300),
            is_published: false
          }).select("id").single();
          if (!uErr && unitRow?.id) {
            savedUnitId = unitRow.id;
            const { data: enLang } = await adminClient.from("languages").select("id").eq("code", "en").maybeSingle();
            if (enLang?.id && Array.isArray(generated.vocabulary)) {
              await adminClient.from("vocabulary").insert(
                generated.vocabulary.slice(0, 6).map((v) => ({
                  language_id: enLang.id,
                  unit_id: savedUnitId,
                  slug: `${unitSlug}_${sanitizeText(v.term, 30).toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
                  term: sanitizeText(v.term, 80),
                  translation_tr: sanitizeText(v.translationTr, 120),
                  phonetic: sanitizeText(v.phonetic, 60),
                  part_of_speech: sanitizeText(v.partOfSpeech, 30) || "noun",
                  example_en: sanitizeText(v.exampleEn, 240),
                  example_tr: sanitizeText(v.exampleTr, 240),
                  difficulty: 1,
                  is_published: false
                }))
              );
            }
            const allowedLessonTypes = ["vocabulary", "grammar", "listening", "reading", "writing", "speaking", "mixed"];
            const allowedExTypes = ["multiple_choice", "fill_blank", "translation"];
            for (let li = 0; li < (generated.lessons || []).slice(0, 3).length; li++) {
              const l = generated.lessons[li];
              const { data: lRow } = await adminClient.from("lessons").insert({
                unit_id: savedUnitId,
                slug: `${unitSlug}_l${li + 1}`,
                lesson_number: li + 1,
                lesson_type: allowedLessonTypes.includes(l.lessonType) ? l.lessonType : "mixed",
                title_en: sanitizeText(l.titleEn, 160),
                title_tr: sanitizeText(l.titleTr, 160),
                xp_reward: Math.max(15, Math.min(50, Number(l.xpReward) || 25)),
                estimated_minutes: 5,
                is_published: false
              }).select("id").single();
              if (lRow?.id && Array.isArray(l.exercises)) {
                for (let ei = 0; ei < l.exercises.slice(0, 4).length; ei++) {
                  const ex = l.exercises[ei];
                  const { data: exRow } = await adminClient.from("exercises").insert({
                    lesson_id: lRow.id,
                    exercise_order: ei + 1,
                    exercise_type: allowedExTypes.includes(ex.type) ? ex.type : "multiple_choice",
                    prompt_en: sanitizeText(ex.promptEn, 300),
                    prompt_tr: sanitizeText(ex.promptTr, 300),
                    answer_key: sanitizeText(ex.answerKey, 160),
                    explanation_tr: sanitizeText(ex.explanationTr, 300),
                    difficulty: 1
                  }).select("id").single();
                  if (exRow?.id && Array.isArray(ex.options)) {
                    await adminClient.from("exercise_options").insert(
                      ex.options.slice(0, 4).map((opt, oi) => ({
                        exercise_id: exRow.id,
                        label: sanitizeText(opt, 120),
                        is_correct: opt.trim().toLowerCase() === (ex.answerKey || "").trim().toLowerCase(),
                        sort_order: oi + 1
                      }))
                    );
                  }
                }
              }
            }
            await writeAdminAuditLog({
              actorUserId: auth.userId,
              actorEmail: auth.email,
              action: "ai.unit_generated",
              targetType: "unit",
              targetId: savedUnitId,
              details: { cefrLevel, topic, lessonsCount: generated.lessons?.length || 0 },
              req
            });
          }
        }
      }
      res.json({ ok: true, savedUnitId, unit: generated });
    } catch (err) {
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);
app.use("/api", (_req, res) => {
  sendError(res, 404, "NOT_FOUND", "API endpoint not found.", "API u\xE7 noktas\u0131 bulunamad\u0131.");
});
async function startServer() {
  const httpServer = http.createServer(app);
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === "true" ? false : { server: httpServer }
      },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.path.startsWith("/api/")) return next();
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        next();
      }
    });
  }
  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`\xD6GRENGO server listening on http://localhost:${PORT} (auth: ${SUPABASE_CONFIGURED ? "supabase" : "local_preview"})`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start \xD6GRENGO server:", err);
  process.exit(1);
});
