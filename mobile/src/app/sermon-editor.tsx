import { Redirect, useLocalSearchParams } from "expo-router";
import React from "react";

/**
 * Giữ tương thích ngược cho mọi liên kết cũ trỏ về /sermon-editor,
 * tự động chuyển sang route soạn bài chuyên biệt toàn màn hình /sermon/edit.
 */
export default function LegacySermonEditorRedirect() {
  const params = useLocalSearchParams<{ id?: string }>();
  if (typeof params.id === "string" && params.id) {
    return (
      <Redirect
        href={{ pathname: "/sermon/edit", params: { id: params.id } }}
      />
    );
  }
  return <Redirect href="/sermon/edit" />;
}
