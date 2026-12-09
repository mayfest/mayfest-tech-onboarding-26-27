import { Link } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import shows from '../schedule.json';

export default function Schedule() {
  return <ScrollView contentContainerStyle={{padding:24}}>
    <Text className="text-3xl font-bold">Festival schedule</Text>
    {shows.map(show => <View key={show.id} className="my-3">
      <Link href={`/event/${show.id}`}><Text className="text-xl underline">{show.artist}</Text></Link>
      <Text>{show.time} · {show.stage}</Text>
    </View>)}
  </ScrollView>;
}
