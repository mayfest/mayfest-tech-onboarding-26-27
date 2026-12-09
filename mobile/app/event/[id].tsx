import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import shows from '../../schedule.json';
export default function Detail() {
  const {id} = useLocalSearchParams<{id:string}>();
  const show = shows.find(s => s.id === id);
  return <View className="p-6"><Text className="text-2xl font-bold">{show?.artist ?? 'Set unavailable'}</Text>
    {show && <Text>{show.stage} · {show.time}</Text>}</View>;
}
