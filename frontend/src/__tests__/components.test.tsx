import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { LoginForm } from '@/components/auth/LoginForm';
import { ItineraryBuilder } from '@/components/itinerary/ItineraryBuilder';
import { DayCard } from '@/components/itinerary/DayCard';
import { MapView } from '@/components/map/MapView';
import { BudgetSlider } from '@/components/ui/BudgetSlider';
import { PaceSelector } from '@/components/ui/PaceSelector';
import { TagInput } from '@/components/ui/TagInput';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Modal } from '@/components/ui/Modal';
import { CollaborationBar } from '@/components/collaboration/CollaborationBar';
import { PresenceIndicator } from '@/components/collaboration/PresenceIndicator';
import { ActivityCard } from '@/components/itinerary/ActivityCard';
import { cn, formatDate, formatCurrency, formatRelative, generateInitials, getCategoryColor, truncate } from '@/lib/utils';

jest.mock('@apollo/client', () => ({
  ...jest.requireActual('@apollo/client'),
  useMutation: () => [jest.fn(), { loading: false }],
  useQuery: () => ({ data: null, loading: false, error: null }),
}));

jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: '1', email: 'test@test.com', displayName: 'Test User' },
    isAuthenticated: true,
    isLoading: false,
    login: jest.fn(),
    signup: jest.fn(),
    logout: jest.fn(),
    updateUser: jest.fn(),
  }),
}));

jest.mock('@/hooks/useItinerary', () => ({
  useItinerary: () => ({
    generateItinerary: jest.fn(),
    itineraries: [],
    loading: false,
  }),
}));

jest.mock('next/router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    query: {},
    pathname: '/',
  }),
}));

jest.mock('react-beautiful-dnd', () => ({
  DragDropContext: ({ children }: any) => children,
  Droppable: ({ children }: any) => children({
    innerRef: jest.fn(),
    droppableProps: {},
    placeholder: null,
  }),
  Draggable: ({ children }: any) => children({
    innerRef: jest.fn(),
    draggableProps: {},
    dragHandleProps: {},
  }),
}));

describe('Utility Functions', () => {
  test('cn merges class names', () => {
    expect(cn('px-4', 'py-2')).toBe('px-4 py-2');
    expect(cn('px-4', false && 'hidden')).toBe('px-4');
  });

  test('formatDate formats correctly', () => {
    const date = '2024-06-15T00:00:00.000Z';
    expect(formatDate(date, 'MMM d, yyyy')).toBe('Jun 15, 2024');
  });

  test('formatCurrency formats correctly', () => {
    expect(formatCurrency(1500)).toBe('$1,500.00');
    expect(formatCurrency(0)).toBe('$0.00');
  });

  test('generateInitials works', () => {
    expect(generateInitials('John Doe')).toBe('JD');
    expect(generateInitials('Alice')).toBe('A');
  });

  test('getCategoryColor returns correct color', () => {
    expect(getCategoryColor('food')).toBe('#ef4444');
    expect(getCategoryColor('unknown')).toBe('#6b7280');
  });

  test('truncate shortens long strings', () => {
    expect(truncate('short')).toBe('short');
    expect(truncate('a'.repeat(200), 10)).toBe('aaaaaaaaaa...');
  });
});

describe('LoginForm', () => {
  test('renders login form', () => {
    render(<LoginForm />);
    expect(screen.getByText('Welcome back')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  test('shows validation for empty fields', async () => {
    render(<LoginForm />);
    const submitBtn = screen.getByRole('button', { name: /sign in/i });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(screen.getByPlaceholderText('you@example.com')).toBeRequired();
    });
  });

  test('switches to signup', () => {
    const onSwitch = jest.fn();
    render(<LoginForm onSwitchToSignup={onSwitch} />);
    fireEvent.click(screen.getByText('Sign up'));
    expect(onSwitch).toHaveBeenCalled();
  });
});

describe('ItineraryBuilder', () => {
  test('renders builder with steps', () => {
    render(<ItineraryBuilder />);
    expect(screen.getByText('Create Your Itinerary')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e\.g\., Paris, Tokyo, Bali/)).toBeInTheDocument();
  });

  test('shows next button disabled initially', () => {
    render(<ItineraryBuilder />);
    const nextBtn = screen.getByRole('button', { name: /next/i });
    expect(nextBtn).toBeDisabled();
  });
});

describe('DayCard', () => {
  const mockDay = {
    id: 'day-1',
    date: '2024-07-01T00:00:00.000Z',
    dayNumber: 1,
    notes: 'First day notes',
    activities: [
      { id: 'act-1', title: 'Visit Eiffel Tower', time: '09:00', cost: 25, category: 'attraction' },
    ],
  };

  test('renders day card with activities', () => {
    render(<DayCard day={mockDay} index={0} />);
    expect(screen.getByText('Day 1')).toBeInTheDocument();
    expect(screen.getByText('Visit Eiffel Tower')).toBeInTheDocument();
  });

  test('shows day number', () => {
    render(<DayCard day={mockDay} index={0} />);
    expect(screen.getByText('1')).toBeInTheDocument();
  });
});

describe('ActivityCard', () => {
  const mockActivity = {
    id: 'act-1',
    title: 'Louvre Museum',
    description: 'World-famous art museum',
    time: '10:00',
    cost: 17,
    category: 'culture',
    isHiddenGem: false,
    tags: ['art', 'history'],
  };

  test('renders activity details', () => {
    render(<ActivityCard activity={mockActivity} index={0} />);
    expect(screen.getByText('Louvre Museum')).toBeInTheDocument();
    expect(screen.getByText('culture')).toBeInTheDocument();
  });

  test('shows hidden gem badge', () => {
    const gemActivity = { ...mockActivity, isHiddenGem: true };
    render(<ActivityCard activity={gemActivity} index={0} />);
    expect(screen.getByText('Hidden Gem')).toBeInTheDocument();
  });
});

describe('MapView', () => {
  test('renders without token message', () => {
    render(<MapView activities={[]} />);
    expect(screen.getByText('Mapbox token not configured')).toBeInTheDocument();
  });
});

describe('BudgetSlider', () => {
  test('renders with default value', () => {
    const onChange = jest.fn();
    render(<BudgetSlider value={2000} onChange={onChange} />);
    expect(screen.getByText('$2,000.00')).toBeInTheDocument();
  });

  test('shows preset buttons', () => {
    const onChange = jest.fn();
    render(<BudgetSlider value={2000} onChange={onChange} />);
    expect(screen.getByText('Budget')).toBeInTheDocument();
    expect(screen.getByText('Moderate')).toBeInTheDocument();
    expect(screen.getByText('Luxury')).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
  });
});

describe('PaceSelector', () => {
  test('renders all pace options', () => {
    const onChange = jest.fn();
    render(<PaceSelector value="moderate" onChange={onChange} />);
    expect(screen.getByText('Relaxed')).toBeInTheDocument();
    expect(screen.getByText('Moderate')).toBeInTheDocument();
    expect(screen.getByText('Intense')).toBeInTheDocument();
  });

  test('highlights selected pace', () => {
    const onChange = jest.fn();
    render(<PaceSelector value="intense" onChange={onChange} />);
    const intenseBtn = screen.getByText('Intense').closest('button');
    expect(intenseBtn).toHaveClass('ring-2');
  });
});

describe('TagInput', () => {
  test('renders tag options', () => {
    const onChange = jest.fn();
    render(<TagInput options={['Adventure', 'Food', 'Culture']} selected={[]} onChange={onChange} />);
    expect(screen.getByText('Adventure')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
  });

  test('shows selected tags', () => {
    const onChange = jest.fn();
    render(<TagInput options={['Adventure', 'Food']} selected={['Food']} onChange={onChange} />);
    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('Selected (1/10)')).toBeInTheDocument();
  });
});

describe('EmptyState', () => {
  test('renders with title and description', () => {
    render(<EmptyState title="Nothing here" description="Add some items" />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByText('Add some items')).toBeInTheDocument();
  });
});

describe('LoadingSpinner', () => {
  test('renders with text', () => {
    render(<LoadingSpinner text="Loading..." />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});

describe('Modal', () => {
  test('renders content when open', () => {
    render(
      <Modal open={true} onOpenChange={jest.fn()} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal content')).toBeInTheDocument();
  });
});

describe('CollaborationBar', () => {
  test('renders nothing with empty collaborators', () => {
    const { container } = render(<CollaborationBar collaborators={[]} />);
    expect(container.firstChild).toBeNull();
  });

  test('shows collaborator count', () => {
    const collaborators = [
      { userId: '1', displayName: 'Alice' },
      { userId: '2', displayName: 'Bob' },
    ];
    render(<CollaborationBar collaborators={collaborators} />);
    expect(screen.getByText('2 people viewing')).toBeInTheDocument();
  });
});

describe('PresenceIndicator', () => {
  test('renders presence dot', () => {
    const { container } = render(<PresenceIndicator />);
    const spans = container.querySelectorAll('span');
    expect(spans.length).toBeGreaterThan(0);
  });
});
