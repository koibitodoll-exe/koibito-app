import React, { useState } from 'react';
import {
  DiaryEntry,
  KoibitoComment,
  KoibitoDiaryContent,
} from '../components/diary/KoibitoDiaryContent';

export default function KoibitoDiaryScreen() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [comments, setComments] = useState<KoibitoComment[]>([]);

  return (
    <KoibitoDiaryContent
      entries={entries}
      setEntries={setEntries}
      comments={comments}
      setComments={setComments}
    />
  );
}
