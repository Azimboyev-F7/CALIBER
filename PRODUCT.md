# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

High school students preparing college applications. They check where their profile stands, decide what to work on next, and build a university list.

## Product Purpose

Caliber evaluates academics, activities and honors, then provides analysis, AI coaching and university recommendations. Success is a student who knows their strongest area, their biggest gap and the next step.

## Positioning

A structured reading of one student's own profile, with a coach that answers from that profile.

## Operating Context

Students build a profile, add activities and honors, run an analysis, review results, shortlist universities, chat with the coach and export a PDF dossier.

## Capabilities and Constraints

- Student app at `/`; admin console at `/rais` (separate look, outside student redesign work).
- Supabase for accounts and data; Gemini for AI, with a local fallback.
- Light and dark themes with a System option; dark is the default.

## Evidence on Hand

- Campus photographs: `src/assets/universities/stanford.jpg`, `mit.jpg`.
- Local university dataset (`src/data/universitiesDatabase.ts`).
- No testimonials, customer counts or outcome statistics. Do not invent any.
- The landing hero reading (82 / 64 / 41) is a sample and must stay labelled as one.

## Product Principles

- Honest over flattering.
- Show the next action, not only the score.
- Label samples and AI judgments as what they are.
