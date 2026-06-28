import { differenceInHours } from 'date-fns';

export type Priority = 'Low' | 'Medium' | 'High';
export type RiskLevel = 'Safe' | 'Warning' | 'Critical';

/**
 * Calculates a numerical urgency score (0-100+) based on priority,
 * deadline proximity, and estimated effort.
 */
export function calculateUrgency(
  priority: Priority,
  deadline: string | Date,
  estimatedHours: number
): number {
  let score = 0;

  // Base score from priority
  switch (priority) {
    case 'High':
      score += 40;
      break;
    case 'Medium':
      score += 20;
      break;
    case 'Low':
      score += 10;
      break;
  }

  const hoursUntilDeadline = differenceInHours(new Date(deadline), new Date());

  // If overdue, it's immediately max urgency
  if (hoursUntilDeadline < 0) {
    return 100 + Math.abs(hoursUntilDeadline); 
  }

  // Calculate effort ratio: (estimated hours / available hours) * 100
  // If effort takes >50% of available time, it gets much higher urgency
  if (hoursUntilDeadline > 0) {
    const effortRatio = estimatedHours / hoursUntilDeadline;
    score += effortRatio * 50; 
  } else {
    // deadline is exactly now
    score += 50;
  }

  // Bonus for very close deadlines (under 24 hours)
  if (hoursUntilDeadline < 24) {
    score += (24 - hoursUntilDeadline);
  }

  return score;
}

/**
 * Determines the risk level of a task based on its urgency score
 * or if it's already overdue.
 */
export function determineRiskLevel(
  urgencyScore: number,
  deadline: string | Date,
  estimatedHours: number
): RiskLevel {
  const hoursUntilDeadline = differenceInHours(new Date(deadline), new Date());

  if (hoursUntilDeadline < 0) return 'Critical';
  
  // If the task takes more hours than what's left
  if (estimatedHours > hoursUntilDeadline) return 'Critical';

  if (urgencyScore > 75) return 'Critical';
  if (urgencyScore > 40) return 'Warning';
  
  return 'Safe';
}
