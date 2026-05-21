import Profile from '../models/profile.model';
import { Profile as ProfileInterface } from '../interfaces/profile.interface';

export class ProfileService {
  async upsertProfile(userId: string, data: Omit<ProfileInterface, 'user_id'>): Promise<ProfileInterface> {
    let profile = await Profile.findOne({ where: { user_id: userId } });

    if (profile) {
      await profile.update({
        name: data.name,
        age: data.age,
        gender: data.gender,
        lifestyle_type: data.lifestyle_type,
        wellness_goal: data.wellness_goal,
        updated_at: new Date(),
      });
    } else {
      profile = await Profile.create({
        user_id: userId,
        name: data.name,
        age: data.age,
        gender: data.gender,
        lifestyle_type: data.lifestyle_type,
        wellness_goal: data.wellness_goal,
      });
    }

    return profile.toJSON() as ProfileInterface;
  }

  async getProfile(userId: string): Promise<ProfileInterface | null> {
    const profile = await Profile.findOne({ where: { user_id: userId } });
    return profile ? (profile.toJSON() as ProfileInterface) : null;
  }
}
