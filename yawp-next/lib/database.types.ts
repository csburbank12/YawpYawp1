export type UserRole = "user" | "moderator" | "admin";
export type NotificationType = "like" | "echo" | "follow" | "reply" | "mention" | "ban_vote";
export type BanVoteChoice = "ban" | "keep";

export type Profile = {
  id: string;
  handle: string;
  display_name: string;
  avatar_emoji: string;
  avatar_url: string | null;
  bio: string | null;
  profile_song: string | null;
  header_color: string;
  theme: string;
  interests: string[];
  reputation: number;
  role: UserRole;
  email_notifications: { dms: boolean; mentions: boolean; follows: boolean; likes: boolean };
  last_yawp_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Yawp = {
  id: string;
  author_id: string;
  content: string;
  reply_to_id: string | null;
  created_at: string;
  updated_at: string;
};

export type DirectMessage = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read: boolean;
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: NotificationType;
  actor_id: string;
  yawp_id: string | null;
  read: boolean;
  created_at: string;
};

export type Hashtag = {
  id: string;
  tag: string;
  usage_count: number;
  last_used_at: string;
};

export type YawpWithAuthor = Yawp & {
  author: Profile;
  like_count: number;
  echo_count: number;
  reply_count: number;
  flag_count: number;
  liked_by_me: boolean;
};

export type ConversationPreview = {
  user: Profile;
  last_message: DirectMessage;
  unread_count: number;
};
