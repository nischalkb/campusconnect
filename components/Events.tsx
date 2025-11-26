import React, { useState } from 'react';
import { Calendar, MapPin, Users, Plus, X, Loader2 } from 'lucide-react';
import { Event, User } from '../types';

interface EventsProps {
  events: Event[];
  currentUser: User;
  onRSVP: (eventId: string) => void;
  onAddEvent: (event: Omit<Event, 'id' | 'attendees'>) => void;
  isAdmin: boolean;
  getAttendeeDetails: (userIds: string[]) => Promise<User[]>;
}

export const Events: React.FC<EventsProps> = ({ events, currentUser, onRSVP, onAddEvent, isAdmin, getAttendeeDetails }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    organizer: 'Campus Admin',
    image: '',
    category: 'social' as const
  });

  // Guest List Modal State
  const [isGuestListOpen, setIsGuestListOpen] = useState(false);
  const [currentEventGuests, setCurrentEventGuests] = useState<User[]>([]);
  const [loadingGuests, setLoadingGuests] = useState(false);
  const [selectedEventTitle, setSelectedEventTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullDate = new Date(`${newEvent.date}T${newEvent.time}`);
    
    onAddEvent({
      title: newEvent.title,
      description: newEvent.description,
      date: fullDate.toISOString(),
      location: newEvent.location,
      organizer: newEvent.organizer,
      image: newEvent.image || 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=1000',
      category: newEvent.category
    });
    
    setIsModalOpen(false);
    setNewEvent({
      title: '',
      description: '',
      date: '',
      time: '',
      location: '',
      organizer: 'Campus Admin',
      image: '',
      category: 'social'
    });
  };

  const handleViewGuestList = async (event: Event) => {
    setSelectedEventTitle(event.title);
    setIsGuestListOpen(true);
    setLoadingGuests(true);
    
    try {
      const attendees = await getAttendeeDetails(event.attendees);
      setCurrentEventGuests(attendees);
    } catch (error) {
      console.error("Failed to load guests", error);
    } finally {
      setLoadingGuests(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end mb-8 animate-fade-in">
        <div>
          <h2 className="text-3xl font-bold font-heading text-slate-900 dark:text-white mb-2">Campus Events</h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg">Discover what's happening around you</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl flex items-center hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 active:scale-95 font-medium"
          >
            <Plus size={20} className="mr-2" />
            Create Event
          </button>
        )}
      </div>

      {/* Guest List Modal */}
      {isGuestListOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl animate-scale-in relative border border-slate-100 dark:border-slate-700 flex flex-col max-h-[80vh]">
            <button 
              onClick={() => setIsGuestListOpen(false)}
              className="absolute top-4 right-4 p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors z-10"
            >
              <X size={20} className="text-slate-500" />
            </button>
            
            <h3 className="text-xl font-bold font-heading text-slate-900 dark:text-white mb-1 pr-8">
              Guest List
            </h3>
            <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium mb-6">{selectedEventTitle}</p>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
              {loadingGuests ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="animate-spin text-indigo-600" size={24} />
                </div>
              ) : currentEventGuests.length > 0 ? (
                currentEventGuests.map(guest => (
                  <div key={guest.id} className="flex items-center p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-xl transition-colors">
                    <img src={guest.avatar} alt={guest.name} className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-600" />
                    <div className="ml-3 overflow-hidden">
                      <p className="font-bold text-slate-800 dark:text-slate-200 text-sm truncate">{guest.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{guest.email}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm">
                  No attendees yet.
                </div>
              )}
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center text-sm text-slate-500 dark:text-slate-400">
              <span>Total Guests</span>
              <span className="font-bold text-slate-900 dark:text-white">{currentEventGuests.length}</span>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-lg p-8 shadow-2xl animate-scale-in relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
            >
              <X size={20} className="text-slate-500" />
            </button>
            
            <h3 className="text-2xl font-bold font-heading text-slate-900 dark:text-white mb-6">Create New Event</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Event Title</label>
                <input 
                  type="text" 
                  required
                  value={newEvent.title}
                  onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea 
                  required
                  rows={3}
                  value={newEvent.description}
                  onChange={e => setNewEvent({...newEvent, description: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date</label>
                  <input 
                    type="date" 
                    required
                    value={newEvent.date}
                    onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Time</label>
                  <input 
                    type="time" 
                    required
                    value={newEvent.time}
                    onChange={e => setNewEvent({...newEvent, time: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Location</label>
                <input 
                  type="text" 
                  required
                  value={newEvent.location}
                  onChange={e => setNewEvent({...newEvent, location: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Image URL (Optional)</label>
                <input 
                  type="url" 
                  value={newEvent.image}
                  onChange={e => setNewEvent({...newEvent, image: e.target.value})}
                  placeholder="https://..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              
              <div className="pt-2">
                <button 
                  type="submit"
                  className="w-full bg-indigo-600 text-white font-bold py-3.5 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 active:scale-95"
                >
                  Create Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {events.map((event, index) => {
          const isAttending = event.attendees.includes(currentUser.id);
          const date = new Date(event.date);
          
          return (
            <div 
              key={event.id} 
              className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden flex flex-col hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group animate-fade-in-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative h-52 overflow-hidden">
                <img src={event.image} alt={event.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-60"></div>
                <div className="absolute top-4 right-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider shadow-lg">
                  {event.category}
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-2xl p-3 text-center min-w-[4rem] shadow-sm border border-indigo-100 dark:border-indigo-800">
                    <span className="block text-xs font-bold uppercase tracking-wider mb-0.5">{date.toLocaleString('default', { month: 'short' })}</span>
                    <span className="block text-2xl font-heading font-bold">{date.getDate()}</span>
                  </div>
                  <div className="flex-1 ml-5">
                    <h3 className="font-bold font-heading text-xl text-slate-900 dark:text-white leading-tight mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{event.title}</h3>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{event.organizer}</p>
                  </div>
                </div>

                <p className="text-slate-600 dark:text-slate-300 text-sm mb-6 line-clamp-2 leading-relaxed">{event.description}</p>

                <div className="mt-auto space-y-3 mb-6">
                  <div className="flex items-center text-slate-500 dark:text-slate-400 text-sm">
                    <MapPin size={18} className="mr-3 text-indigo-500 flex-shrink-0" />
                    <span className="truncate font-medium">{event.location}</span>
                  </div>
                  <div className="flex items-center text-slate-500 dark:text-slate-400 text-sm">
                    <Calendar size={18} className="mr-3 text-indigo-500 flex-shrink-0" />
                    <span className="font-medium">{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex items-center text-slate-500 dark:text-slate-400 text-sm">
                    <Users size={18} className="mr-3 text-indigo-500 flex-shrink-0" />
                    <span className="font-medium">{event.attendees.length} attending</span>
                  </div>
                </div>

                {isAdmin ? (
                  <button
                    onClick={() => handleViewGuestList(event)}
                    className="w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-all active:scale-95 bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30 flex items-center justify-center"
                  >
                    <Users size={18} className="mr-2" />
                    View Guest List ({event.attendees.length})
                  </button>
                ) : (
                  <button
                    onClick={() => onRSVP(event.id)}
                    className={`w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-all active:scale-95 ${
                      isAttending
                        ? 'bg-green-100 text-green-700 border border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/50'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30'
                    }`}
                  >
                    {isAttending ? '✓ ATTENDING' : 'RSVP NOW'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};