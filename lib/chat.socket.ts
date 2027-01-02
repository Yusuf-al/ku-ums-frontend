import { io, type Socket } from "socket.io-client"
import { apiBase } from "@/lib/env"
import type { SocketAck } from "@/types/chat.types"

/** The server of the API, unless NEXT_PUBLIC_SOCKET_URL names another one */
function resolveSocketUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SOCKET_URL
  if (explicit) return explicit

  const api = process.env.NEXT_PUBLIC_API_URL || apiBase()
  // The second argument is for a relative address such as "/api/v1"
  return new URL(api, window.location.origin).origin
}

let socket: Socket | null = null

export function getChatSocket(): Socket {
  if (!socket) {
    socket = io(resolveSocketUrl(), {
      withCredentials: true,
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    })
  }

  return socket
}

/** The server closes every connection of a user whose tokens changed */
export function reconnectChatSocket() {
  socket?.disconnect().connect()
}

/**
 * For logout and login. The server knows a connection by the user who opened it,
 * so the next user must not get the old one.
 */
export function closeChatSocket() {
  socket?.disconnect()
  socket = null
}

/**
 * Emits an event and resolves with the `data` of the server acknowledgement.
 *
 * The backend replies with an envelope: { success, data } or { success, message }.
 * Resolving with the whole envelope (the previous behaviour) put an object
 * without id / sender / createdAt into the message list, which rendered as
 * "Unknown member" with "Invalid Date".
 */
export function emitWithAck<T>(
  socket: Socket,
  event: string,
  payload: unknown
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    socket
      .timeout(10_000)
      .emit(event, payload, (error: Error | null, ack?: SocketAck<T>) => {
        if (error) {
          reject(new Error("The server did not respond. Please try again."))
          return
        }

        if (!ack?.success) {
          reject(new Error(ack?.message ?? `${event} failed`))
          return
        }

        resolve(ack.data as T)
      })
  })
}
