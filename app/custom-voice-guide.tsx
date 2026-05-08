import CustomVoiceGuideScreen from '@/components/CustomVoiceGuideScreen';
import { router } from 'expo-router';

export default function CustomVoiceGuidePage() {
  return <CustomVoiceGuideScreen onBack={() => router.back()} />;
}