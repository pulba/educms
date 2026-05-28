/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    user: {
      id: string;           // Firebase UID
      uid: string;          // Firebase UID (alias)
      email: string;
      name: string;
      displayName: string | null;
      photoUrl: string | null;
      role: string;
    } | null;
  }
}
