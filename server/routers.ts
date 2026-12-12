import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { ENV } from "./_core/env";

const categoryValues = ["Design", "Tech", "Business", "Creative", "Other"] as const;

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  catalog: router({
    list: publicProcedure.query(async () => ({ offers: await db.listSkillOffers() })),
  }),

  offers: router({
    mine: protectedProcedure.query(({ ctx }) => db.listSkillOffersForUser(ctx.user.id)),
    create: protectedProcedure
      .input(z.object({
        title: z.string().trim().min(2).max(120),
        description: z.string().trim().min(8).max(1200),
        category: z.enum(categoryValues),
        wantsToLearn: z.string().trim().max(160).default(""),
        availability: z.string().trim().max(120).default("Flexible"),
      }))
      .mutation(async ({ ctx, input }) => {
        const name = ctx.user.name?.trim() || "Campus mentor";
        const initials = name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
        await db.createSkillOffer({
          ownerId: ctx.user.id,
          ownerName: name,
          ownerInitials: initials || "CM",
          ownerAccent: "violet",
          ownerRole: "Northbridge student",
          campus: "Northbridge University",
          title: input.title,
          description: input.description,
          category: input.category,
          wantsToLearn: input.wantsToLearn,
          availability: input.availability,
          rating: 500,
          sessionCount: 0,
          status: "active",
        });
        return { success: true } as const;
      }),
  }),

  exchanges: router({
    propose: protectedProcedure
      .input(z.object({ offerId: z.number().int().positive(), notes: z.string().trim().max(1000).optional() }))
      .mutation(async ({ ctx, input }) => {
        const offer = await db.getSkillOffer(input.offerId);
        if (!offer) throw new TRPCError({ code: "NOT_FOUND", message: "Skill offer not found" });
        if (offer.ownerId === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot exchange with your own offer" });
        await db.createExchange({ offerId: offer.id, learnerId: ctx.user.id, teacherId: offer.ownerId, notes: input.notes });
        return { success: true } as const;
      }),
  }),

  sessions: router({
    mine: protectedProcedure.query(({ ctx }) => db.listSessionsForUser(ctx.user.id)),
  }),

  credits: router({
    mine: protectedProcedure.query(({ ctx }) => db.listCreditTransactions(ctx.user.id)),
  }),

  admin: router({
    status: adminProcedure.query(() => ({ ownerConfigured: Boolean(ENV.ownerOpenId) })),
    overview: adminProcedure.query(() => db.getAdminOverview()),
    setUserRole: adminProcedure
      .input(z.object({ userId: z.number().int().positive(), role: z.enum(["user", "admin"]) }))
      .mutation(({ input }) => db.setUserRole(input.userId, input.role)),
    setOfferStatus: adminProcedure
      .input(z.object({ offerId: z.number().int().positive(), status: z.enum(["active", "paused"]) }))
      .mutation(({ input }) => db.setOfferStatus(input.offerId, input.status)),
    setSessionStatus: adminProcedure
      .input(z.object({ sessionId: z.number().int().positive(), status: z.enum(["proposed", "confirmed", "completed", "cancelled"]) }))
      .mutation(({ input }) => db.setSessionStatus(input.sessionId, input.status)),
  }),
});

export type AppRouter = typeof appRouter;
