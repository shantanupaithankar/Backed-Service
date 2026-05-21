import Assessment from '../models/assessment.model';
import Result from '../models/result.model';
import { Assessment as AssessmentInterface } from '../interfaces/assessment.interface';
import { Result as ResultInterface } from '../interfaces/result.interface';

export class AssessmentService {
  async submitAssessment(userId: string, data: Omit<AssessmentInterface, 'user_id'>): Promise<{ assessment: Assessment; result: ResultInterface & { disclaimer: string } }> {
    // Create the assessment
    const assessment = await Assessment.create({
      user_id: userId,
      sleep_quality: data.sleep_quality,
      stress_level: data.stress_level,
      digestion_status: data.digestion_status,
      energy_level: data.energy_level,
      daily_activity_level: data.daily_activity_level,
      water_intake: data.water_intake,
    });

    // Compute dummy wellness score
    let score = 50; // Base score
    if (data.sleep_quality.toLowerCase() === 'good') score += 10;
    if (data.sleep_quality.toLowerCase() === 'poor') score -= 10;
    
    if (data.stress_level.toLowerCase() === 'low') score += 10;
    if (data.stress_level.toLowerCase() === 'high') score -= 10;

    if (data.digestion_status.toLowerCase() === 'good') score += 10;
    if (data.digestion_status.toLowerCase() === 'poor') score -= 10;

    if (data.energy_level.toLowerCase() === 'high') score += 10;
    if (data.energy_level.toLowerCase() === 'low') score -= 10;

    // Cap score between 0 and 100
    const wellnessScore = Math.max(0, Math.min(100, score));

    // Calculate dummy Vata / Pitta / Kapha percentages
    // Let's vary them based on answers to look realistic but purely dummy
    let vata = 33;
    let pitta = 33;
    let kapha = 34;

    if (data.stress_level.toLowerCase() === 'high') {
      vata = 50;
      pitta = 30;
      kapha = 20;
    } else if (data.digestion_status.toLowerCase() === 'poor') {
      vata = 25;
      pitta = 50;
      kapha = 25;
    } else if (data.daily_activity_level.toLowerCase() === 'sedentary') {
      vata = 20;
      pitta = 30;
      kapha = 50;
    }

    // Dummy lifestyle suggestions
    const lifestyleSuggestions = [
      'Practice 10 minutes of deep breathing exercises (Pranayama) daily to balance stress.',
      'Prefer warm, cooked foods and sip warm water throughout the day to support digestion.',
      'Establish a regular sleep schedule, aiming to sleep by 10:00 PM for optimal recovery.',
    ];

    const disclaimer = 'Disclaimer: This wellness score, dosha percentage, and suggestions are based on simplified dummy rules for demonstration purposes only. They do not constitute professional medical advice, diagnosis, or treatment.';

    // Create the result in database
    const result = await Result.create({
      user_id: userId,
      assessment_id: assessment.id,
      wellness_score: wellnessScore,
      vata_percentage: vata,
      pitta_percentage: pitta,
      kapha_percentage: kapha,
      lifestyle_suggestions: lifestyleSuggestions,
    });

    return {
      assessment,
      result: {
        ...(result.toJSON() as ResultInterface),
        disclaimer,
      },
    };
  }

  async getHistory(userId: string): Promise<any[]> {
    return Assessment.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      include: [
        {
          model: Result,
          as: 'result',
        },
      ],
    });
  }

  async getLatestResult(userId: string): Promise<(ResultInterface & { disclaimer: string }) | null> {
    const result = await Result.findOne({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
    });

    if (!result) return null;

    const disclaimer = 'Disclaimer: This wellness score, dosha percentage, and suggestions are based on simplified dummy rules for demonstration purposes only. They do not constitute professional medical advice, diagnosis, or treatment.';

    return {
      ...(result.toJSON() as ResultInterface),
      disclaimer,
    };
  }
}
