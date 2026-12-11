import { StudentProfile } from '../models/StudentProfile.js';

export async function profileRetrievalTool() {
  let profile = await StudentProfile.findOne().sort({ updatedAt: -1 });

  if (!profile) {
    profile = await StudentProfile.create({
      name: 'Aarav Sharma',
      email: 'aarav.sharma@campus.edu',
      college: 'National Institute of Technology',
      degree: 'B.Tech',
      branch: 'Computer Science and Engineering',
      graduationYear: 2026,
      cgpa: 8.2,
      activeBacklogs: 0,
      skills: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Python', 'Git', 'REST APIs'],
      careerInterests: ['Full Stack Development', 'Backend Engineering', 'AI Engineering'],
      preferredLocations: ['Bengaluru', 'Hyderabad', 'Remote'],
      minPackageLPA: 6,
    });
  }

  return profile;
}
