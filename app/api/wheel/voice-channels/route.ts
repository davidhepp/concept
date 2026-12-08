import { NextResponse } from "next/server";
import {
  getWheelVoiceChannels,
  WheelAccessError,
} from "@/lib/wheel/repository";

export async function GET(request: Request) {
  try {
    return NextResponse.json(await getWheelVoiceChannels(request.headers), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof WheelAccessError
            ? error.message
            : "Unable to load voice channels.",
      },
      {
        status: error instanceof WheelAccessError ? error.status : 503,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  }
}
