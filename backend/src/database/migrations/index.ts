import { InitSchema1795219200000 } from './1795219200000-init-schema.js';
import { DiagnosesCropRequired1795392000000 } from './1795392000000-diagnoses-crop-required.js';
import { DiseasePathogenGroups1795737600000 } from './1795737600000-disease-pathogen-groups.js';
import { BilingualContent1796169600000 } from './1796169600000-bilingual-content.js';
import { ReminderSchedule1796176800000 } from './1796176800000-reminder-schedule.js';
import { CropCareIntervals1797062400000 } from './1797062400000-crop-care-intervals.js';
import { RemoveImageCredits1797408000000 } from './1797408000000-remove-image-credits.js';

/** Liệt kê tường minh để chạy được cả từ dist/ (ESM) lẫn trong test. */
export const MIGRATIONS = [
  InitSchema1795219200000,
  DiagnosesCropRequired1795392000000,
  DiseasePathogenGroups1795737600000,
  BilingualContent1796169600000,
  ReminderSchedule1796176800000,
  CropCareIntervals1797062400000,
  RemoveImageCredits1797408000000,
];
