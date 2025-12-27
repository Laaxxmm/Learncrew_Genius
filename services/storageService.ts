
import { UserProfile } from '../types';

const USER_PREFIX = 'aptigenius_user_';

// Default values for new fields to ensure backward compatibility
const DEFAULT_USER_DEFAULTS: Partial<UserProfile> = {
    xp: 0,
    streak: 0,
    gems: 0,
    currentDay: 1,
    totalDays: 30,
    completedLessons: [],
    mockTestsTaken: 0,
    isDarkMode: false,
    coachingInterest: false,
    savedLessonState: null, // Added for lesson resume feature
    customKnowledge: '', // Added for custom context
};

export const saveUser = (user: UserProfile) => {
    try {
        localStorage.setItem(`${USER_PREFIX}${user.phone}`, JSON.stringify(user));
    } catch (e) {
        console.error("Storage quota exceeded or error", e);
        alert("Storage full! Please clear some space or we cannot save your progress.");
    }
};

export const getUser = (phone: string): UserProfile | null => {
    const data = localStorage.getItem(`${USER_PREFIX}${phone}`);
    if (data) {
        try {
            const parsed = JSON.parse(data);
            // Merge parsed data with defaults to ensure all fields exist even after app updates
            return { ...DEFAULT_USER_DEFAULTS, ...parsed } as UserProfile;
        } catch (e) {
            console.error("Error parsing user data", e);
            return null;
        }
    }
    return null;
};

export const updateUserProgress = (phone: string, updates: Partial<UserProfile>) => {
    const currentUser = getUser(phone);
    if (currentUser) {
        const updatedUser = { ...currentUser, ...updates };
        saveUser(updatedUser);
        return updatedUser;
    }
    return null;
};

export const getAllUsers = (): UserProfile[] => {
    const users: UserProfile[] = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(USER_PREFIX)) {
            const data = localStorage.getItem(key);
            if (data) {
                try {
                    const parsed = JSON.parse(data);
                    users.push({ ...DEFAULT_USER_DEFAULTS, ...parsed } as UserProfile);
                } catch (e) {
                    console.error("Skipping invalid user data", key);
                }
            }
        }
    }
    return users;
}
