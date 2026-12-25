// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { useState } from "react";
import { View } from "react-native";
import { Redirect } from "expo-router";
import { ChatBubble } from "@/components/ChatBubble";
import { putFile } from "@/lib/files/file-store";

/**
 * Only for e2e/android-smoke.yaml, which cannot sign in and so cannot reach a
 * chat: one real chat bubble holding a made-up file. The smoke workflow sets the
 * flag at build time; in every other build this route goes home.
 */
export default function ShareSmokeScreen() {
  const [fileId] = useState(() =>
    process.env.EXPO_PUBLIC_SHARE_SMOKE === "1" ? putFile("OpenRecord share smoke test\n", "share-smoke.txt") : null,
  );
  if (!fileId) return <Redirect href="/" />;
  return (
    <View style={{ flex: 1, justifyContent: "center" }}>
      <ChatBubble role="assistant" content={`Your export is ready.\n\n[file:${fileId}]`} />
    </View>
  );
}
