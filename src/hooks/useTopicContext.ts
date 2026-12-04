import { useOutletContext } from "react-router-dom";
import type { TopicBundle } from "../lib/types";

export function useTopicContext(): TopicBundle {
  return useOutletContext<TopicBundle>();
}
