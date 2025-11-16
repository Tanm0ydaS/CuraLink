// lib/socket-types.ts
import { Server as NetServer } from "http";
import { Server } from "socket.io";
import type { NextApiResponse } from "next";

export type NextApiResponseServerIO = NextApiResponse & {
  socket: {
    server: NetServer & {
      io?: Server;
    };
  };
};
