(() => {
  // Both views use thresholds frozen on Anagram development data.
  const fig = document.getElementById('fig-timeline');
  if (!fig) return;

  // Percentages replayed by reports/blog-release/operating-points/generator_detection.py.
  const MODELS = [
  {
    "name": "Llama 3.3 70B",
    "date": "2024-12-06",
    "lab": "Meta",
    "elSeen": false,
    "elHeld": true,
    "ai_recall": {
      "EditLens Llama": 97.51243781094527,
      "EditLens RoBERTa": 91.04477611940298,
      "ProseLens 30B": 100.0,
      "ProseLens ModernBERT": 97.51243781094527,
      "Fast-DetectGPT": 94.02985074626866,
      "Binoculars": 96.01990049751244
    },
    "macro_f1": {
      "EditLens Llama": 50.10026449018885,
      "EditLens RoBERTa": 47.48058646674432
    }
  },
  {
    "name": "GPT-4.1",
    "date": "2025-04-14",
    "lab": "OpenAI",
    "elSeen": true,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 99.03846153846155,
      "EditLens RoBERTa": 83.65384615384616,
      "ProseLens 30B": 100.0,
      "ProseLens ModernBERT": 97.59615384615384,
      "Fast-DetectGPT": 36.05769230769231,
      "Binoculars": 20.192307692307693
    },
    "macro_f1": {
      "EditLens Llama": 50.98981156630672,
      "EditLens RoBERTa": 43.406627662902864
    }
  },
  {
    "name": "Gemini 2.5 Flash",
    "date": "2025-06-17",
    "lab": "Google",
    "elSeen": true,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 100.0,
      "EditLens RoBERTa": 95.87628865979381,
      "ProseLens 30B": 99.48453608247422,
      "ProseLens ModernBERT": 97.42268041237114,
      "Fast-DetectGPT": 69.0721649484536,
      "Binoculars": 21.1340206185567
    },
    "macro_f1": {
      "EditLens Llama": 58.72697335881787,
      "EditLens RoBERTa": 56.54692257658446
    }
  },
  {
    "name": "gpt-oss-120b",
    "date": "2025-08-05",
    "lab": "OpenAI",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 99.23371647509579,
      "EditLens RoBERTa": 57.8544061302682,
      "ProseLens 30B": 99.61685823754789,
      "ProseLens ModernBERT": 97.31800766283524,
      "Fast-DetectGPT": 72.03065134099617,
      "Binoculars": 20.306513409961685
    },
    "macro_f1": {
      "EditLens Llama": 58.26368546674726,
      "EditLens RoBERTa": 30.924881314492996
    }
  },
  {
    "name": "Kimi K2.6",
    "date": "2026-04-20",
    "lab": "Moonshot",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 95.32710280373831,
      "EditLens RoBERTa": 60.280373831775705,
      "ProseLens 30B": 100.0,
      "ProseLens ModernBERT": 91.58878504672897,
      "Fast-DetectGPT": 4.205607476635514,
      "Binoculars": 0.46728971962616817
    },
    "macro_f1": {
      "EditLens Llama": 56.804466981483195,
      "EditLens RoBERTa": 39.777365431403645
    }
  },
  {
    "name": "GPT-5.6 Sol",
    "date": "2026-07-09",
    "lab": "OpenAI",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 96.93877551020408,
      "EditLens RoBERTa": 73.46938775510205,
      "ProseLens 30B": 100.0,
      "ProseLens ModernBERT": 92.3469387755102,
      "Fast-DetectGPT": 12.244897959183673,
      "Binoculars": 10.204081632653061
    },
    "macro_f1": {
      "EditLens Llama": 55.022222496100056,
      "EditLens RoBERTa": 43.04148088672608
    }
  },
  {
    "name": "GLM 5.3 Flash",
    "date": "2026-08-26",
    "lab": "Zhipu",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 91.66666666666666,
      "EditLens RoBERTa": 44.73684210526316,
      "ProseLens 30B": 98.68421052631578,
      "ProseLens ModernBERT": 89.47368421052632,
      "Fast-DetectGPT": 14.035087719298245,
      "Binoculars": 3.508771929824561
    },
    "macro_f1": {
      "EditLens Llama": 56.61717789764563,
      "EditLens RoBERTa": 27.143701951507982
    }
  },
  {
    "name": "Gemini 3.8 Flash",
    "date": "2026-09-02",
    "lab": "Google",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 96.07843137254902,
      "EditLens RoBERTa": 72.54901960784314,
      "ProseLens 30B": 99.01960784313727,
      "ProseLens ModernBERT": 90.68627450980392,
      "Fast-DetectGPT": 3.9215686274509802,
      "Binoculars": 1.4705882352941175
    },
    "macro_f1": {
      "EditLens Llama": 57.81549028447047,
      "EditLens RoBERTa": 42.96550471558984
    }
  },
  {
    "name": "Muse Spark 1.3",
    "date": "2026-09-02",
    "lab": "Meta",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 90.32258064516128,
      "EditLens RoBERTa": 43.54838709677419,
      "ProseLens 30B": 96.7741935483871,
      "ProseLens ModernBERT": 70.96774193548387,
      "Fast-DetectGPT": 6.451612903225806,
      "Binoculars": 4.301075268817205
    },
    "macro_f1": {
      "EditLens Llama": 48.36303388027526,
      "EditLens RoBERTa": 26.689257625452317
    }
  },
  {
    "name": "GPT-6 Astra",
    "date": "2026-09-04",
    "lab": "OpenAI",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 93.62745098039215,
      "EditLens RoBERTa": 62.254901960784316,
      "ProseLens 30B": 95.58823529411765,
      "ProseLens ModernBERT": 87.74509803921569,
      "Fast-DetectGPT": 2.450980392156863,
      "Binoculars": 1.9607843137254901
    },
    "macro_f1": {
      "EditLens Llama": 47.684807874644015,
      "EditLens RoBERTa": 34.557691115677855
    }
  },
  {
    "name": "Step 5 preview",
    "date": "2026-09-20",
    "lab": "StepFun",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 94.14634146341463,
      "EditLens RoBERTa": 60.0,
      "ProseLens 30B": 99.51219512195122,
      "ProseLens ModernBERT": 91.21951219512195,
      "Fast-DetectGPT": 24.390243902439025,
      "Binoculars": 6.829268292682928
    },
    "macro_f1": {
      "EditLens Llama": 54.561970089943166,
      "EditLens RoBERTa": 35.90448264270076
    }
  },
  {
    "name": "Grok 4.7",
    "date": "2026-09-21",
    "lab": "xAI",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 92.06349206349206,
      "EditLens RoBERTa": 41.269841269841265,
      "ProseLens 30B": 99.47089947089947,
      "ProseLens ModernBERT": 86.77248677248677,
      "Fast-DetectGPT": 2.1164021164021163,
      "Binoculars": 1.5873015873015872
    },
    "macro_f1": {
      "EditLens Llama": 55.203076493399074,
      "EditLens RoBERTa": 27.929978237648083
    }
  },
  {
    "name": "Claude Opus 5.5",
    "date": "2026-09-22",
    "lab": "Anthropic",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 84.23236514522821,
      "EditLens RoBERTa": 29.045643153526974,
      "ProseLens 30B": 95.0207468879668,
      "ProseLens ModernBERT": 84.23236514522821,
      "Fast-DetectGPT": 16.182572614107883,
      "Binoculars": 1.6597510373443984
    },
    "macro_f1": {
      "EditLens Llama": 46.43633941421708,
      "EditLens RoBERTa": 20.08111933622852
    }
  },
  {
    "name": "GPT-6 Luna",
    "date": "2026-09-22",
    "lab": "OpenAI",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 93.6842105263158,
      "EditLens RoBERTa": 61.578947368421055,
      "ProseLens 30B": 98.42105263157895,
      "ProseLens ModernBERT": 84.73684210526315,
      "Fast-DetectGPT": 17.36842105263158,
      "Binoculars": 7.894736842105263
    },
    "macro_f1": {
      "EditLens Llama": 52.91200054003041,
      "EditLens RoBERTa": 37.84269916777222
    }
  },
  {
    "name": "Claude Sonnet 5.5",
    "date": "2026-09-28",
    "lab": "Anthropic",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 89.25619834710744,
      "EditLens RoBERTa": 32.64462809917356,
      "ProseLens 30B": 98.7603305785124,
      "ProseLens ModernBERT": 88.84297520661157,
      "Fast-DetectGPT": 28.512396694214875,
      "Binoculars": 5.371900826446281
    },
    "macro_f1": {
      "EditLens Llama": 52.79308256321945,
      "EditLens RoBERTa": 17.745347684679754
    }
  },
  {
    "name": "GPT-6.1 Sol",
    "date": "2026-09-29",
    "lab": "OpenAI",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 90.990990990991,
      "EditLens RoBERTa": 55.4054054054054,
      "ProseLens 30B": 97.74774774774775,
      "ProseLens ModernBERT": 88.28828828828829,
      "Fast-DetectGPT": 5.405405405405405,
      "Binoculars": 3.153153153153153
    },
    "macro_f1": {
      "EditLens Llama": 52.17712570653747,
      "EditLens RoBERTa": 35.83768380817303
    }
  },
  {
    "name": "Claude Haiku 5.5",
    "date": "2026-10-07",
    "lab": "Anthropic",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 92.79661016949152,
      "EditLens RoBERTa": 48.728813559322035,
      "ProseLens 30B": 99.57627118644068,
      "ProseLens ModernBERT": 84.32203389830508,
      "Fast-DetectGPT": 40.25423728813559,
      "Binoculars": 5.932203389830509
    },
    "macro_f1": {
      "EditLens Llama": 55.13057254700077,
      "EditLens RoBERTa": 28.308087033296903
    }
  },
  {
    "name": "Gemini 4 Argon",
    "date": "2026-10-13",
    "lab": "Google",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 91.75257731958763,
      "EditLens RoBERTa": 53.608247422680414,
      "ProseLens 30B": 97.42268041237114,
      "ProseLens ModernBERT": 85.56701030927834,
      "Fast-DetectGPT": 19.072164948453608,
      "Binoculars": 3.0927835051546393
    },
    "macro_f1": {
      "EditLens Llama": 52.45103561986069,
      "EditLens RoBERTa": 32.549847096795936
    }
  },
  {
    "name": "Nemotron 3.5 Super VL",
    "date": "2026-10-15",
    "lab": "NVIDIA",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 98.96907216494846,
      "EditLens RoBERTa": 62.371134020618555,
      "ProseLens 30B": 99.48453608247422,
      "ProseLens ModernBERT": 91.75257731958763,
      "Fast-DetectGPT": 30.412371134020617,
      "Binoculars": 6.185567010309279
    },
    "macro_f1": {
      "EditLens Llama": 59.56572860129876,
      "EditLens RoBERTa": 41.20912181580903
    }
  },
  {
    "name": "DeepSeek V4.1 Flash 1017",
    "date": "2026-10-17",
    "lab": "DeepSeek",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 93.08510638297872,
      "EditLens RoBERTa": 54.25531914893617,
      "ProseLens 30B": 99.46808510638297,
      "ProseLens ModernBERT": 90.95744680851064,
      "Fast-DetectGPT": 30.851063829787233,
      "Binoculars": 10.638297872340425
    },
    "macro_f1": {
      "EditLens Llama": 57.8078078078078,
      "EditLens RoBERTa": 32.08586051741694
    }
  },
  {
    "name": "Kimi K3.1 Pro",
    "date": "2026-10-23",
    "lab": "Moonshot",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 94.7867298578199,
      "EditLens RoBERTa": 61.137440758293835,
      "ProseLens 30B": 99.0521327014218,
      "ProseLens ModernBERT": 91.4691943127962,
      "Fast-DetectGPT": 5.687203791469194,
      "Binoculars": 2.3696682464454977
    },
    "macro_f1": {
      "EditLens Llama": 52.09874197906114,
      "EditLens RoBERTa": 36.85855020790749
    }
  },
  {
    "name": "GPT-6.1 Terra",
    "date": "2026-10-26",
    "lab": "OpenAI",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 90.76923076923077,
      "EditLens RoBERTa": 58.97435897435898,
      "ProseLens 30B": 97.94871794871794,
      "ProseLens ModernBERT": 77.94871794871796,
      "Fast-DetectGPT": 11.794871794871794,
      "Binoculars": 9.230769230769232
    },
    "macro_f1": {
      "EditLens Llama": 55.09598827874047,
      "EditLens RoBERTa": 37.56822256805988
    }
  },
  {
    "name": "Gemini 4 Carbon",
    "date": "2026-11-10",
    "lab": "Google",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 94.08866995073892,
      "EditLens RoBERTa": 65.02463054187191,
      "ProseLens 30B": 100.0,
      "ProseLens ModernBERT": 85.71428571428571,
      "Fast-DetectGPT": 1.477832512315271,
      "Binoculars": 0.9852216748768473
    },
    "macro_f1": {
      "EditLens Llama": 52.460009258002174,
      "EditLens RoBERTa": 35.82555646004579
    }
  },
  {
    "name": "Qwen4 Max",
    "date": "2026-11-16",
    "lab": "Qwen",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 58.4,
      "EditLens RoBERTa": 8.0,
      "ProseLens 30B": 94.8,
      "ProseLens ModernBERT": 79.60000000000001,
      "Fast-DetectGPT": 6.800000000000001,
      "Binoculars": 1.2
    },
    "macro_f1": {
      "EditLens Llama": 34.693224084011995,
      "EditLens RoBERTa": 9.20317672602389
    }
  },
  {
    "name": "GPT-6.2 Astra",
    "date": "2026-11-17",
    "lab": "OpenAI",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 72.03389830508475,
      "EditLens RoBERTa": 27.966101694915253,
      "ProseLens 30B": 64.40677966101694,
      "ProseLens ModernBERT": 45.76271186440678,
      "Fast-DetectGPT": 1.694915254237288,
      "Binoculars": 1.694915254237288
    },
    "macro_f1": {
      "EditLens Llama": 40.49570148161697,
      "EditLens RoBERTa": 23.063835072897632
    }
  },
  {
    "name": "GPT-6.2 Sol",
    "date": "2026-11-17",
    "lab": "OpenAI",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 83.41013824884793,
      "EditLens RoBERTa": 47.465437788018434,
      "ProseLens 30B": 75.57603686635944,
      "ProseLens ModernBERT": 52.53456221198156,
      "Fast-DetectGPT": 5.0691244239631335,
      "Binoculars": 4.147465437788019
    },
    "macro_f1": {
      "EditLens Llama": 41.90560740525462,
      "EditLens RoBERTa": 27.806180172908633
    }
  },
  {
    "name": "Gemini 4 Neon",
    "date": "2026-11-18",
    "lab": "Google",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 92.85714285714286,
      "EditLens RoBERTa": 60.952380952380956,
      "ProseLens 30B": 99.04761904761905,
      "ProseLens ModernBERT": 87.14285714285714,
      "Fast-DetectGPT": 10.952380952380953,
      "Binoculars": 4.285714285714286
    },
    "macro_f1": {
      "EditLens Llama": 57.30245065895442,
      "EditLens RoBERTa": 36.33886289490667
    }
  },
  {
    "name": "Inkling 2 Mini",
    "date": "2026-11-21",
    "lab": "Thinking Machines",
    "elSeen": false,
    "elHeld": false,
    "ai_recall": {
      "EditLens Llama": 97.28506787330316,
      "EditLens RoBERTa": 60.18099547511312,
      "ProseLens 30B": 99.5475113122172,
      "ProseLens ModernBERT": 95.02262443438913,
      "Fast-DetectGPT": 13.122171945701359,
      "Binoculars": 0.904977375565611
    },
    "macro_f1": {
      "EditLens Llama": 59.72653554175294,
      "EditLens RoBERTa": 33.46446391627114
    }
  }
];

  const BASELINES = [
    { id: 'EditLens Llama', short: 'EditLens (3B)', label: 'EditLens 3B', color: '#6250d6', cutIdx: 2, isEL: true, fpr1: '0.91%' },
    { id: 'EditLens RoBERTa', short: 'EditLens (355M)', label: 'EditLens 355M', color: '#a855a0', cutIdx: 2, isEL: true, fpr1: '0.96%' },
    { id: 'ProseLens 30B', short: 'ProseLens (30B-A3B)', label: 'ProseLens 30B-A3B', color: '#0d7a6f', cutIdx: 15, isEL: false, fpr1: '0.97%' },
    { id: 'ProseLens ModernBERT', short: 'ProseLens (395M)', label: 'ProseLens 395M', color: '#c47f2b', cutIdx: 15, isEL: false, fpr1: '0.98%' },
    { id: 'Fast-DetectGPT', short: 'Fast-DetectGPT', label: 'Fast-DetectGPT', color: '#78716c', cutIdx: null, isEL: false, fpr1: '1.06%' },
    { id: 'Binoculars', short: 'Binoculars', label: 'Binoculars', color: '#64748b', cutIdx: null, isEL: false, fpr1: '1.10%' }
  ];

  const METRIC_LABELS = {
    ai_recall: 'Binary AI recall',
    macro_f1: 'Three-way document macro-F1'
  };

  const controls = fig.querySelector('.timeline-controls');
  const summaryEl = fig.querySelector('.timeline-summary');
  const canvas = fig.querySelector('.timeline-canvas');
  const readout = fig.querySelector('.timeline-readout');
  const metricBtns = Array.from(fig.querySelectorAll('.timeline-metric-toggle button'));
  const labSelect = fig.querySelector('.tl-lab-select');

  let metric = 'ai_recall';
  let selectedLab = '';
  const selections = {
    ai_recall: ['EditLens Llama', 'ProseLens 30B'],
    macro_f1: ['EditLens Llama', 'EditLens RoBERTa']
  };
  let selectedIdx = 24; // GPT-6.2 Astra

  const labCounts = {};
  for (const m of MODELS) labCounts[m.lab] = (labCounts[m.lab] || 0) + 1;
  const sortedLabs = Object.entries(labCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  if (labSelect) {
    labSelect.innerHTML = `<option value="">All labs</option>` +
      sortedLabs.map(([l, c]) => `<option value="${l}">${l} (${c})</option>`).join('');
    labSelect.addEventListener('change', () => {
      selectedLab = labSelect.value;
      if (selectedLab) {
        const lastIdx = MODELS.map((m, i) => m.lab === selectedLab ? i : -1).filter(i => i >= 0).pop();
        if (lastIdx != null) selectedIdx = lastIdx;
      }
      render();
    });
  }

  const chipMap = new Map();
  for (const b of BASELINES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tl-chip';
    btn.dataset.id = b.id;
    btn.style.setProperty('--c', b.color);
    btn.setAttribute('role', 'checkbox');
    btn.innerHTML = `<span class="tl-chk" aria-hidden="true">✓</span><i style="background:${b.color}" aria-hidden="true"></i><span class="${b.id === 'ProseLens 30B' ? 'draft-revision' : ''}">${b.label}</span>`;
    btn.addEventListener('click', () => {
      const activeIds = selections[metric];
      const pos = activeIds.indexOf(b.id);
      if (pos !== -1) {
        if (activeIds.length > 1) activeIds.splice(pos, 1);
      } else {
        if (activeIds.length >= 3) activeIds.shift();
        activeIds.push(b.id);
      }
      render();
    });
    controls.append(btn);
    chipMap.set(b.id, btn);
  }

  for (const btn of metricBtns) {
    btn.addEventListener('click', () => {
      metric = btn.dataset.metric;
      for (const b of metricBtns) {
        const on = b.dataset.metric === metric;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      }
      render();
    });
  }

  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent, text) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) n.setAttribute(k, String(v));
    if (text != null) n.textContent = text;
    if (parent) parent.append(n);
    return n;
  };

  function fmtDate(iso) {
    const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const [y, m, day] = iso.split('-');
    return `${Number(day)} ${MON[Number(m) - 1]} ${y}`;
  }

  function meanOf(arr) {
    return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  }

  function getShownSeries() {
    const list = selections[metric].map(id => BASELINES.find(b => b.id === id)).filter(Boolean);
    return list.length ? list : [BASELINES[0]];
  }

  function renderSummary(shown) {
    if (!summaryEl) return;
    const items = shown.map(d => {
      const vals = MODELS.map((m, i) => ({ i, v: m[metric][d.id] })).filter(x => x.v != null);
      const allAvg = meanOf(vals.map(x => x.v));
      let meanHtml = '';
      if (d.cutIdx != null) {
        const mB = meanOf(vals.filter(x => x.i <= d.cutIdx).map(x => x.v));
        const mA = meanOf(vals.filter(x => x.i > d.cutIdx).map(x => x.v));
        meanHtml = `<strong>${mB.toFixed(1)}% → ${mA.toFixed(1)}%</strong> <span class="tl-sum-fpr">(through → after marker · test human FPR ${d.fpr1})</span>`;
      } else {
        meanHtml = `<strong>${allAvg.toFixed(1)}% mean</strong> <span class="tl-sum-fpr">(all generators · test human FPR ${d.fpr1})</span>`;
      }
      return `<span class="tl-sum-item"><i class="tl-sum-dot" style="background:${d.color}"></i><span>${d.short}:</span> ${meanHtml}</span>`;
    }).join('');
    summaryEl.innerHTML = items;
  }

  function renderReadout() {
    const m = MODELS[selectedIdx];
    const shown = getShownSeries().filter(d => m[metric][d.id] != null);
    let roleNote = '';
    if (m.elSeen) roleNote = ' · seen in EditLens training';
    else if (m.elHeld) roleNote = ' · EditLens intentional holdout';
    const items = shown.map(d =>
      `<span class="tl-val"><i style="background:${d.color}"></i>${d.short}: <strong>${m[metric][d.id].toFixed(1)}%</strong></span>`
    ).join('');
    readout.innerHTML = `<span class="tl-mod"><strong>${m.name}</strong> <span class="tl-meta">(${m.lab} · ${fmtDate(m.date)}${roleNote} · ${METRIC_LABELS[metric]})</span></span><span class="tl-vals">${items}</span>`;
  }

  function render() {
    for (const b of BASELINES) {
      const btn = chipMap.get(b.id);
      btn.disabled = !(b.id in MODELS[0][metric]);
      btn.classList.toggle('is-disabled', btn.disabled);
      const on = selections[metric].includes(b.id);
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-checked', String(on));
    }

    const shown = getShownSeries();
    renderSummary(shown);

    const yMin = 0;
    const yTicks = [0, 25, 50, 75, 100];

    const W = 920, H = 266;
    const padL = 40, padR = 16, padT = 28, padB = 44;
    const pw = W - padL - padR, ph = H - padT - padB;

    const step = pw / MODELS.length;
    const xAt = i => padL + (i + 0.5) * step;
    const xCut = (xAt(2) + xAt(3)) / 2;
    const yAt = v => padT + ((100 - v) / (100 - yMin)) * ph;

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'tl-svg', role: 'img', tabindex: '0', 'aria-label': METRIC_LABELS[metric] + ' across 28 generators in release order. Use the left and right arrow keys to inspect a generator.' });

    const elSeries = shown.find(d => d.cutIdx === 2);
    const plSeries = shown.find(d => d.cutIdx === 15);
    const xPL = (xAt(15) + xAt(16)) / 2;

    if (elSeries) {
      el('rect', { x: padL, y: padT, width: xCut - padL, height: ph, fill: '#f3f1fb', opacity: 0.85 }, svg);
    } else if (plSeries) {
      el('rect', { x: padL, y: padT, width: xPL - padL, height: ph, fill: '#eef8f6', opacity: 0.7 }, svg);
    }

    for (const v of yTicks) {
      const y = yAt(v);
      el('line', { x1: padL, x2: W - padR, y1: y, y2: y, stroke: '#ebedf0', 'stroke-width': 1 }, svg);
      el('text', { x: padL - 7, y: y + 3.5, 'text-anchor': 'end', class: 'tl-axis' }, svg, `${v}%`);
    }
    el('line', { x1: padL, x2: W - padR, y1: padT + ph, y2: padT + ph, stroke: '#9ca3af', 'stroke-width': 1 }, svg);

    if (elSeries) {
      el('line', { x1: xCut, x2: xCut, y1: padT - 5, y2: padT + ph, stroke: elSeries.color, 'stroke-width': 1.3 }, svg);
      el('text', { x: xCut, y: padT - 10, 'text-anchor': 'middle', class: 'tl-cutoff draft-revision-svg', fill: elSeries.color }, svg, 'EditLens cutoff · Jun 2025');
      el('text', { x: xCut - 6, y: padT + ph - 7, 'text-anchor': 'end', class: 'tl-era' }, svg, '← before');
      el('text', { x: xCut + 6, y: padT + ph - 7, 'text-anchor': 'start', class: 'tl-era' }, svg, 'after →');
    }
    if (plSeries) {
      el('line', { x1: xPL, x2: xPL, y1: padT - 5, y2: padT + ph, stroke: plSeries.color, 'stroke-width': 1.25, 'stroke-dasharray': '3 3' }, svg);
      el('text', { x: xPL, y: padT - 10, 'text-anchor': 'middle', class: 'tl-cutoff draft-revision-svg', fill: plSeries.color }, svg, 'ProseLens paper · Oct 2026');
    }

    const cursorLine = el('line', { x1: xAt(selectedIdx), x2: xAt(selectedIdx), y1: padT, y2: padT + ph, stroke: '#cbd5e1', 'stroke-width': 1.1, 'stroke-dasharray': '2 2' }, svg);

    const ticks = [
      { i: 0, text: "Dec '24", anchor: 'start' },
      { i: 2, text: "Jun '25", anchor: 'middle' },
      { i: 4, text: "Apr '26", anchor: 'middle' },
      { i: 7, text: "Sep '26", anchor: 'middle' },
      { i: 16, text: "Oct '26", anchor: 'middle' },
      { i: 22, text: "Nov '26", anchor: 'middle' },
      { i: 27, text: "Late Nov '26", anchor: 'end' }
    ];
    for (const t of ticks) {
      const tx = xAt(t.i);
      el('line', { x1: tx, x2: tx, y1: padT + ph, y2: padT + ph + 4, stroke: '#6b7280', 'stroke-width': 1 }, svg);
      el('text', { x: tx, y: padT + ph + 15, 'text-anchor': t.anchor, class: 'tl-axis' }, svg, t.text);
    }
    el('text', { x: padL + pw / 2, y: H - 6, 'text-anchor': 'middle', class: 'tl-axis-title checklist-revision-svg' }, svg, 'Generators in release order');

    const gTraces = el('g', {}, svg);
    if (!selectedLab) {
      for (const d of shown) {
        const pts = MODELS.map((m, i) => ({ x: xAt(i), v: m[metric][d.id] })).filter(p => p.v != null);
        if (pts.length > 1) {
          const dStr = pts.map((p, k) => `${k ? 'L' : 'M'}${p.x.toFixed(1)},${yAt(p.v).toFixed(1)}`).join(' ');
          el('path', { d: dStr, fill: 'none', stroke: d.color, 'stroke-width': 1.15, opacity: 0.22, 'stroke-linejoin': 'round' }, gTraces);
        }
      }
    }

    const gMeans = el('g', {}, svg);
    const meanInfos = [];
    const obstacles = [];
    if (!selectedLab) {
      if (elSeries) obstacles.push({ x0: xCut - 3, x1: xCut + 3, y0: padT, y1: padT + ph });
      if (plSeries) obstacles.push({ x0: xPL - 3, x1: xPL + 3, y0: padT, y1: padT + ph });
    } else if (elSeries) {
      obstacles.push({ x0: xCut - 48, x1: xCut + 48, y0: padT + ph - 16, y1: padT + ph });
    }

    for (const d of shown) {
      const vals = MODELS.map((m, i) => ({ i, v: m[metric][d.id] })).filter(x => x.v != null);
      if (d.cutIdx != null) {
        const pre = vals.filter(x => x.i <= d.cutIdx).map(x => x.v);
        const post = vals.filter(x => x.i > d.cutIdx).map(x => x.v);
        const mB = meanOf(pre), mA = meanOf(post);
        const xc = d.cutIdx === 2 ? xCut : xPL;
        el('line', { x1: padL, x2: xc, y1: yAt(mB), y2: yAt(mB), stroke: d.color, 'stroke-width': 1.8, 'stroke-dasharray': '4 3', opacity: selectedLab ? 0.22 : 0.94 }, gMeans);
        el('line', { x1: xc, x2: W - padR, y1: yAt(mA), y2: yAt(mA), stroke: d.color, 'stroke-width': 2.2, opacity: selectedLab ? 0.22 : 0.96 }, gMeans);
        if (!selectedLab) {
          obstacles.push({ x0: padL, x1: xc, y0: yAt(mB) - 2, y1: yAt(mB) + 2 });
          obstacles.push({ x0: xc, x1: W - padR, y0: yAt(mA) - 2, y1: yAt(mA) + 2 });
        }
        const spans = d.cutIdx === 15
          ? [{ yl: yAt(mA), xa: xc + 8, xb: W - padR - 4 }, { yl: yAt(mB), xa: xCut + 8, xb: xc - 8 }]
          : [{ yl: yAt(mA), xa: xc + 8, xb: W - padR - 4 }];
        meanInfos.push({ d, text: `${d.short}: ${mB.toFixed(1)}% → ${mA.toFixed(1)}%`, spans });
      } else {
        const avg = meanOf(vals.map(x => x.v));
        el('line', { x1: padL, x2: W - padR, y1: yAt(avg), y2: yAt(avg), stroke: d.color, 'stroke-width': 2.2, opacity: selectedLab ? 0.22 : 0.96 }, gMeans);
        if (!selectedLab) {
          obstacles.push({ x0: padL, x1: W - padR, y0: yAt(avg) - 2, y1: yAt(avg) + 2 });
        }
        meanInfos.push({ d, text: `${d.short}: ${avg.toFixed(1)}% mean`, spans: [{ yl: yAt(avg), xa: xCut + 10, xb: W - padR - 4 }] });
      }
    }

    const gLab = el('g', {}, svg);
    if (selectedLab) {
      for (const d of shown) {
        const pts = MODELS.map((m, i) => ({ m, i, v: m[metric][d.id] }))
          .filter(p => p.m.lab === selectedLab && p.v != null);
        if (pts.length > 1) {
          const coords = pts.map(p => ({ x: xAt(p.i), y: yAt(p.v) }));
          const dPath = coords.map((c, k) => `${k ? 'L' : 'M'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
          el('path', { d: dPath, fill: 'none', stroke: d.color, 'stroke-width': 2.0, 'stroke-linejoin': 'round' }, gLab);
          for (let k = 1; k < coords.length; k++) {
            const a = coords[k - 1], b = coords[k];
            const steps = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6));
            for (let s = 1; s < steps; s++) {
              const t = s / steps;
              const sx = a.x + (b.x - a.x) * t, sy = a.y + (b.y - a.y) * t;
              obstacles.push({ x0: sx - 2.5, x1: sx + 2.5, y0: sy - 2.5, y1: sy + 2.5 });
            }
          }
        }
      }
    }

    const gDots = el('g', {}, svg);
    const dotGroups = [];
    const gapX = shown.length > 1 ? 1.8 : 0;
    const offX = idx => (idx - (shown.length - 1) / 2) * gapX;

    const drawOrder = shown.map((d, si) => ({ d, si })).reverse();
    for (const { d, si } of drawOrder) {
      for (let i = 0; i < MODELS.length; i++) {
        const m = MODELS[i];
        const val = m[metric][d.id];
        if (val == null) continue;
        const cx = xAt(i) + offX(si), cy = yAt(val);
        const dim = selectedLab && m.lab !== selectedLab;
        const isSel = i === selectedIdx;
        const hollowSeen = d.isEL && m.elSeen;
        const hollowHeld = d.isEL && m.elHeld;
        let node;
        if (hollowHeld) {
          const s = isSel ? 5.2 : 4.2;
          const pts = `${cx.toFixed(1)},${(cy - s).toFixed(1)} ${(cx + s).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${(cy + s).toFixed(1)} ${(cx - s).toFixed(1)},${cy.toFixed(1)}`;
          node = el('polygon', {
            points: pts,
            fill: '#ffffff',
            stroke: d.color,
            'stroke-width': 2.0,
            opacity: dim ? 0.16 : 1,
            'data-diamond': '1',
            'data-cx': cx.toFixed(1),
            'data-cy': cy.toFixed(1)
          }, gDots);
        } else {
          const r = isSel ? 4.8 : 3.5;
          node = el('circle', {
            cx: cx.toFixed(1),
            cy: cy.toFixed(1),
            r,
            fill: hollowSeen ? '#ffffff' : d.color,
            stroke: hollowSeen ? d.color : '#ffffff',
            'stroke-width': hollowSeen ? 2.0 : (isSel ? 1.5 : 1.0),
            opacity: dim ? 0.16 : 1
          }, gDots);
        }
        if (!dim) obstacles.push({ x0: cx - 3.8, x1: cx + 3.8, y0: cy - 3.8, y1: cy + 3.8 });
        dotGroups.push({ idx: i, el: node, hollow: hollowSeen || hollowHeld, diamond: hollowHeld, cx, cy, dim });
      }
    }

    const gNotes = el('g', {}, svg);
    if (elSeries) obstacles.push({ x0: xCut - 76, x1: xCut + 76, y0: 0, y1: padT - 2 });
    if (plSeries) obstacles.push({ x0: xPL - 78, x1: xPL + 78, y0: 0, y1: padT - 2 });
    const collides = box =>
      box.x0 < padL + 2 || box.x1 > W - padR - 2 || box.y0 < padT - 1 || box.y1 > padT + ph - 13 ||
      obstacles.some(o => box.x0 < o.x1 && box.x1 > o.x0 && box.y0 < o.y1 && box.y1 > o.y0);

    if (!selectedLab) {
      for (const mi of meanInfos) {
        const yOffsets = [14, -7, 23, -15, 32, -23, 41];
        const estW = (mi.text.length + 2) * 5.85;
        let bestBox = null, bestCx = 0, bestCy = 0;
        for (const sp of mi.spans) {
          for (const dy of yOffsets) {
            const cy = sp.yl + dy;
            for (let cx = sp.xb - estW / 2; cx >= sp.xa + estW / 2; cx -= 12) {
              const box = { x0: cx - estW / 2 - 3, x1: cx + estW / 2 + 3, y0: cy - 9, y1: cy + 2.5 };
              if (!collides(box)) { bestBox = box; bestCx = cx; bestCy = cy; break; }
            }
            if (bestBox) break;
          }
          if (bestBox) break;
        }
        if (bestBox) {
          obstacles.push(bestBox);
          const lbl = el('text', { x: bestCx.toFixed(1), y: bestCy.toFixed(1), 'text-anchor': 'middle', class: 'tl-mean-lbl' }, gNotes);
          const dotSpan = el('tspan', { fill: mi.d.color }, lbl, '● ');
          dotSpan.setAttribute('font-size', '9.5px');
          el('tspan', {}, lbl, mi.text);
        }
      }

      const callouts = [
        { idx: 23, label: 'Qwen4 Max', preferLeft: true },
        { idx: 24, label: 'GPT-6.2 Astra', preferLeft: false }
      ];
      for (const co of callouts) {
        const candSeries = shown.filter(d => MODELS[co.idx][metric][d.id] != null);
        if (!candSeries.length) continue;
        const lowestD = candSeries.reduce((a, b) =>
          MODELS[co.idx][metric][a.id] <= MODELS[co.idx][metric][b.id] ? a : b
        );
        const val = MODELS[co.idx][metric][lowestD.id];
        if (val > 88) continue;
        const px = xAt(co.idx), py = yAt(val);
        const lw = co.label.length * 5.6 + 6;
        const tries = co.preferLeft
          ? [{ x: px - 7, anchor: 'end', x0: px - 7 - lw, x1: px - 5, y: py + 3.5 },
             { x: px + 7, anchor: 'start', x0: px + 5, x1: px + 7 + lw, y: py + 3.5 }]
          : [{ x: px + 7, anchor: 'start', x0: px + 5, x1: px + 7 + lw, y: py + 3.5 },
             { x: px - 7, anchor: 'end', x0: px - 7 - lw, x1: px - 5, y: py + 3.5 }];
        for (const tr of tries) {
          const box = { x0: tr.x0, x1: tr.x1, y0: tr.y - 8, y1: tr.y + 2 };
          if (!collides(box)) {
            obstacles.push(box);
            el('text', { x: tr.x.toFixed(1), y: tr.y.toFixed(1), 'text-anchor': tr.anchor, class: 'tl-pt-lbl' }, gNotes, co.label);
            break;
          }
        }
      }
    }

    const hitW = step;
    const gHits = el('g', {}, svg);
    const pointSelectors = [];
    svg.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let next = selectedIdx;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = MODELS.length - 1;
      if (event.key === 'ArrowLeft') next = Math.max(0, selectedIdx - 1);
      if (event.key === 'ArrowRight') next = Math.min(MODELS.length - 1, selectedIdx + 1);
      pointSelectors[next]();
    });
    for (let i = 0; i < MODELS.length; i++) {
      const hx = xAt(i);
      const rect = el('rect', { x: hx - hitW / 2, y: padT, width: hitW, height: ph, fill: 'transparent', class: 'tl-hit' }, gHits);
      const scores = shown.map(d => d.label + ' ' + MODELS[i][metric][d.id].toFixed(1) + '%');
      el('title', {}, rect, [MODELS[i].name, fmtDate(MODELS[i].date), METRIC_LABELS[metric], scores.join(', ')].join(' · '));
      const select = () => {
        selectedIdx = i;
        cursorLine.setAttribute('x1', hx);
        cursorLine.setAttribute('x2', hx);
        for (const dg of dotGroups) {
          const on = dg.idx === i;
          if (dg.diamond) {
            const s = on ? 5.2 : 4.2;
            dg.el.setAttribute('points', `${dg.cx.toFixed(1)},${(dg.cy - s).toFixed(1)} ${(dg.cx + s).toFixed(1)},${dg.cy.toFixed(1)} ${dg.cx.toFixed(1)},${(dg.cy + s).toFixed(1)} ${(dg.cx - s).toFixed(1)},${dg.cy.toFixed(1)}`);
          } else {
            dg.el.setAttribute('r', on ? 4.8 : 3.5);
            if (!dg.hollow) dg.el.setAttribute('stroke-width', on ? 1.5 : 1.0);
          }
        }
        renderReadout();
      };
      pointSelectors.push(select);
      rect.addEventListener('mouseenter', select);
      rect.addEventListener('click', select);
    }

    canvas.replaceChildren(svg);
    renderReadout();
  }

  render();
})();
