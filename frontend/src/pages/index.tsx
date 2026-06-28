import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { FiCompass, FiZap, FiUsers, FiMap, FiArrowRight, FiStar, FiGlobe, FiShield } from 'react-icons/fi';

const features = [
  {
    icon: FiZap,
    title: 'AI-Powered Planning',
    description: 'Our AI creates personalized itineraries based on your preferences, budget, and travel style.',
  },
  {
    icon: FiMap,
    title: 'Interactive Maps',
    description: 'Visualize your entire trip on an interactive map with routes, markers, and nearby attractions.',
  },
  {
    icon: FiUsers,
    title: 'Real-Time Collaboration',
    description: 'Plan trips with friends and family in real-time. See changes as they happen.',
  },
  {
    icon: FiStar,
    title: 'Hidden Gems',
    description: 'Discover off-the-beaten-path locations and local favorites that most tourists miss.',
  },
  {
    icon: FiGlobe,
    title: 'Global Coverage',
    description: 'From Paris to Tokyo, Wanderly covers destinations worldwide with local expertise.',
  },
  {
    icon: FiShield,
    title: 'Smart Budgeting',
    description: 'Stay on track with intelligent cost estimates and budget-friendly recommendations.',
  },
];

const testimonials = [
  {
    name: 'Sarah Johnson',
    avatar: 'https://i.pravatar.cc/100?u=sarah',
    text: 'Wanderly planned the most amazing trip to Japan! Every recommendation was spot-on.',
    rating: 5,
  },
  {
    name: 'Mike Chen',
    avatar: 'https://i.pravatar.cc/100?u=mike',
    text: 'The collaboration feature made planning our group trip so much easier. Highly recommend!',
    rating: 5,
  },
  {
    name: 'Emma Williams',
    avatar: 'https://i.pravatar.cc/100?u=emma',
    text: 'I discovered so many hidden gems I would never have found on my own. Game changer!',
    rating: 5,
  },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-wanderly-50 to-white pb-20 pt-16 dark:from-gray-950 dark:to-gray-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl lg:text-6xl">
              Your AI-Powered
              <span className="text-wanderly-600"> Travel Companion</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-400">
              Wanderly creates personalized travel itineraries using AI. Just tell us where you want to go,
              your interests, and budget — we&apos;ll handle the rest.
            </p>
            <div className="mt-8 flex items-center justify-center gap-4">
              {isAuthenticated ? (
                <Link href="/itinerary/new" className="btn-primary px-8 py-3 text-base">
                  Create Your Itinerary
                  <FiArrowRight className="ml-2 h-5 w-5" />
                </Link>
              ) : (
                <>
                  <Link href="/api/auth/signin" className="btn-primary px-8 py-3 text-base">
                    Get Started Free
                    <FiArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                  <Link href="/api/auth/signin" className="btn-secondary px-8 py-3 text-base">
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Everything you need to plan the perfect trip
            </h2>
            <p className="mt-4 text-gray-500 dark:text-gray-400">
              From AI recommendations to real-time collaboration, Wanderly has you covered.
            </p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="card group transition-all hover:shadow-md"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-wanderly-100 text-wanderly-600 dark:bg-wanderly-900 dark:text-wanderly-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-20 dark:bg-gray-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Loved by travelers worldwide
            </h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.name} className="card">
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <FiStar key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">&ldquo;{t.text}&rdquo;</p>
                <div className="mt-4 flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="h-8 w-8 rounded-full" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{t.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Ready to plan your next adventure?
          </h2>
          <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
            Join thousands of travelers who use Wanderly to create unforgettable trips.
          </p>
          <div className="mt-8">
            <Link
              href={isAuthenticated ? '/itinerary/new' : '/api/auth/signin'}
              className="btn-primary px-10 py-3 text-base"
            >
              Start Planning Now
              <FiArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
