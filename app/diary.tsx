import { Stack } from 'expo-router';
import React, { useState } from 'react';
import { DiaryContent, DiaryEntry, KoibitoComment } from '../components/diary/DiaryContent';

export default function DiaryScreen() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [comments, setComments] = useState<KoibitoComment[]>([]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <DiaryContent
        entries={entries}
        setEntries={setEntries}
        comments={comments}
        setComments={setComments}
      />
    </>
  );
}
