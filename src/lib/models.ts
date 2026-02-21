import { ObjectId } from "mongodb";

export interface Group {
  _id?: ObjectId;
  groupId: string;
  name: string;
  createdAt: Date;
}

export interface Message {
  _id?: ObjectId;
  messageId: string;
  groupId: string;
  content: string;
  createdAt: Date;
}

export interface Member {
  _id?: ObjectId;
  groupId: string;
  name: string;
  joinedAt: Date;
}

export interface GroupWithStats extends Group {
  memberCount: number;
  messageCount: number;
}
