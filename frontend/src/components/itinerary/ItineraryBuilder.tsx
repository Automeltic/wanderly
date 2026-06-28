import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useItinerary } from '@/hooks/useItinerary';
import { cn, formatDate } from '@/lib/utils';
import { DatePicker } from '@/components/ui/DatePicker';
import { TagInput } from '@/components/ui/TagInput';
import { BudgetSlider } from '@/components/ui/BudgetSlider';
import { PaceSelector } from '@/components/ui/PaceSelector';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiArrowRight, FiCheck, FiMapPin, FiCalendar, FiHeart, FiDollarSign, FiZap } from 'react-icons/fi';

const STEPS = [
  { id: 1, title: 'Destination & Dates', icon: FiCalendar },
  { id: 2, title: 'Your Interests', icon: FiHeart },
  { id: 3, title: 'Budget & Pace', icon: FiDollarSign },
  { id: 4, title: 'Review & Generate', icon: FiZap },
];

const INTEREST_OPTIONS = [
  'Adventure', 'Culture', 'Food', 'History', 'Nature', 'Shopping',
  'Nightlife', 'Art', 'Beach', 'Hiking', 'Museums', 'Architecture',
  'Wildlife', 'Photography', 'Music', 'Wellness', 'Sports', 'Local Experiences',
];

export function ItineraryBuilder() {
  const router = useRouter();
  const { generateItinerary } = useItinerary();
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);

  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    interests: [] as string[],
    budget: 2000,
    pace: 'moderate' as 'relaxed' | 'moderate' | 'intense',
  });

  const updateField = (field: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.destination.trim().length > 0 && formData.startDate && formData.endDate;
      case 2:
        return formData.interests.length > 0;
      case 3:
        return formData.budget > 0;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep((s) => s + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const result = await generateItinerary({
        destination: formData.destination,
        startDate: formData.startDate,
        endDate: formData.endDate,
        interests: formData.interests,
        budget: formData.budget,
        pace: formData.pace,
      });
      toast.success('Itinerary generated!');
      router.push(`/itinerary/${result.id}`);
    } catch (err) {
      toast.error('Failed to generate itinerary. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Create Your Itinerary
        </h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          Let AI craft the perfect trip for you
        </p>
      </div>

      <div className="mb-10">
        <div className="flex items-center justify-between">
          {STEPS.map((step, idx) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all',
                    currentStep > step.id
                      ? 'border-wanderly-600 bg-wanderly-600 text-white'
                      : currentStep === step.id
                      ? 'border-wanderly-600 text-wanderly-600'
                      : 'border-gray-300 text-gray-400 dark:border-gray-600 dark:text-gray-500'
                  )}
                >
                  {currentStep > step.id ? (
                    <FiCheck className="h-5 w-5" />
                  ) : (
                    <step.icon className="h-4 w-4" />
                  )}
                </div>
                <span
                  className={cn(
                    'mt-2 hidden text-xs font-medium sm:block',
                    currentStep >= step.id
                      ? 'text-wanderly-600 dark:text-wanderly-400'
                      : 'text-gray-400 dark:text-gray-500'
                  )}
                >
                  {step.title}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={cn(
                    'h-0.5 flex-1 mx-2',
                    currentStep > step.id
                      ? 'bg-wanderly-600'
                      : 'bg-gray-200 dark:bg-gray-700'
                  )}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="card">
        {currentStep === 1 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Where are you going?
            </h2>
            <div>
              <label className="label">Destination</label>
              <div className="relative">
                <FiMapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={formData.destination}
                  onChange={(e) => updateField('destination', e.target.value)}
                  className="input-field pl-10"
                  placeholder="e.g., Paris, Tokyo, Bali..."
                />
              </div>
            </div>
            <DatePicker
              startDate={formData.startDate}
              endDate={formData.endDate}
              onChange={(start, end) => {
                updateField('startDate', start);
                updateField('endDate', end);
              }}
            />
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              What are you interested in?
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Select your interests to personalize your itinerary
            </p>
            <TagInput
              options={INTEREST_OPTIONS}
              selected={formData.interests}
              onChange={(interests) => updateField('interests', interests)}
            />
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-8 animate-fade-in">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Set your preferences
            </h2>
            <BudgetSlider
              value={formData.budget}
              onChange={(v) => updateField('budget', v)}
            />
            <PaceSelector
              value={formData.pace}
              onChange={(v) => updateField('pace', v)}
            />
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Review your trip
            </h2>
            <div className="space-y-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <FiMapPin className="h-5 w-5 text-wanderly-600" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Destination</p>
                  <p className="font-medium text-gray-900 dark:text-white">{formData.destination}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FiCalendar className="h-5 w-5 text-wanderly-600" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Dates</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {formatDate(formData.startDate)} - {formatDate(formData.endDate)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FiHeart className="h-5 w-5 text-wanderly-600" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Interests</p>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {formData.interests.map((i) => (
                      <span key={i} className="rounded-full bg-wanderly-100 px-2.5 py-0.5 text-xs font-medium text-wanderly-800 dark:bg-wanderly-900 dark:text-wanderly-200">
                        {i}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FiDollarSign className="h-5 w-5 text-wanderly-600" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Budget</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    ${formData.budget.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FiZap className="h-5 w-5 text-wanderly-600" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Pace</p>
                  <p className="font-medium capitalize text-gray-900 dark:text-white">{formData.pace}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-gray-200 pt-6 dark:border-gray-700">
          <button
            onClick={handleBack}
            disabled={currentStep === 1}
            className="btn-ghost flex items-center gap-2 disabled:opacity-50"
          >
            <FiArrowLeft className="h-4 w-4" />
            Back
          </button>

          {currentStep < 4 ? (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="btn-primary flex items-center gap-2"
            >
              Next
              <FiArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="btn-primary flex items-center gap-2"
            >
              {isGenerating ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <FiZap className="h-4 w-4" />
                  Generate Itinerary
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
