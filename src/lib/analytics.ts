import { Task } from './store';
import { differenceInHours } from 'date-fns';

export interface ProductivityInsights {
  mostMissedCategory: string | null;
  frequentMissedTimeSlot: string | null;
  totalMissed: number;
}

/**
 * Analyzes the user's task history to find patterns in procrastination or missed deadlines.
 */
export function analyzeTaskPatterns(tasks: Task[]): ProductivityInsights {
  const missedTasks = tasks.filter(t => {
    if (t.status === 'completed') return false;
    return differenceInHours(new Date(t.deadline), new Date()) < 0;
  });

  if (missedTasks.length === 0) {
    return { mostMissedCategory: null, frequentMissedTimeSlot: null, totalMissed: 0 };
  }

  // Count missed by category
  const categoryCount: Record<string, number> = {};
  missedTasks.forEach(t => {
    categoryCount[t.category] = (categoryCount[t.category] || 0) + 1;
  });

  let mostMissedCategory = Object.keys(categoryCount).reduce((a, b) => categoryCount[a] > categoryCount[b] ? a : b);

  // Count missed by time of day (Morning: 6-12, Afternoon: 12-18, Evening: 18-24, Night: 0-6)
  const timeSlotCount: Record<string, number> = {
    'Morning (6AM - 12PM)': 0,
    'Afternoon (12PM - 6PM)': 0,
    'Evening (6PM - 12AM)': 0,
    'Night (12AM - 6AM)': 0,
  };

  missedTasks.forEach(t => {
    const hour = new Date(t.deadline).getHours();
    if (hour >= 6 && hour < 12) timeSlotCount['Morning (6AM - 12PM)']++;
    else if (hour >= 12 && hour < 18) timeSlotCount['Afternoon (12PM - 6PM)']++;
    else if (hour >= 18 && hour < 24) timeSlotCount['Evening (6PM - 12AM)']++;
    else timeSlotCount['Night (12AM - 6AM)']++;
  });

  let frequentMissedTimeSlot = Object.keys(timeSlotCount).reduce((a, b) => timeSlotCount[a] > timeSlotCount[b] ? a : b);
  if (timeSlotCount[frequentMissedTimeSlot] === 0) frequentMissedTimeSlot = 'Unknown';

  return {
    mostMissedCategory,
    frequentMissedTimeSlot: frequentMissedTimeSlot !== 'Unknown' ? frequentMissedTimeSlot : null,
    totalMissed: missedTasks.length
  };
}
