import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Truck,
  Factory,
  Leaf,
  ShieldCheck,
  BarChart3,
  Clock,
  Sparkles,
  Recycle,
  Building2,
  Send,
  MapPin,
  Mail,
  Phone,
  CheckCircle2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEFAULT_CATEGORY_CARDS = [
  {
    name: 'Plastic',
    description: 'PET bottles, HDPE containers, packaging films, and clean household plastics.',
    examples: ['Water bottles', 'Milk jugs', 'Detergent containers'],
  },
  {
    name: 'Paper',
    description: 'Newspapers, office sheets, magazines, notebooks, and clean paper products.',
    examples: ['Newspapers', 'Office paper', 'Magazines'],
  },
  {
    name: 'Cardboard',
    description: 'Corrugated shipping boxes, packaging cartons, and flattened paperboard.',
    examples: ['Delivery boxes', 'Cereal cartons', 'Moving cartons'],
  },
  {
    name: 'Metal',
    description: 'Aluminum beverage cans, tin food cans, scrap iron, copper, and steel items.',
    examples: ['Soda cans', 'Tin cans', 'Scrap steel'],
  },
  {
    name: 'Glass',
    description: 'Clear, green, and amber glass bottles and jars sorted for cullet processing.',
    examples: ['Beverage bottles', 'Sauce jars', 'Glass containers'],
  },
  {
    name: 'Electronic Waste',
    description: 'Discarded electronics, cables, circuit boards, small appliances, and batteries.',
    examples: ['Old laptops', 'Chargers & cables', 'Mobile phones'],
  },
  {
    name: 'Organic Waste',
    description: 'Compostable kitchen scraps, garden trimmings, leaves, and biodegradable matter.',
    examples: ['Kitchen scraps', 'Coffee grounds', 'Yard trimmings'],
  },
  {
    name: 'Mixed Waste',
    description: 'Pre-sorted dry recyclable bundles containing multiple material streams.',
    examples: ['Dry recyclables', 'Mixed packaging', 'Bulk cleanout'],
  },
];

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [publicStats, setPublicStats] = useState({
    totalKgRecycled: 0,
    co2SavedKg: 0,
    completedPickupsCount: 0,
    activeCollectors: 0,
    partnerRecyclers: 0,
    householdsServed: 0,
  });
  const [categories, setCategories] = useState(DEFAULT_CATEGORY_CARDS);
  const [recyclers, setRecyclers] = useState([]);
  const [selectedMaterialFilter, setSelectedMaterialFilter] = useState('All');

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sendingContact, setSendingContact] = useState(false);

  useEffect(() => {
    const loadHomepageData = async () => {
      try {
        const { data } = await api.get('/stats/public');
        if (data.stats) setPublicStats(data.stats);
        if (data.categories?.length > 0) setCategories(data.categories);
        if (data.recyclers) setRecyclers(data.recyclers);
      } catch {
        // Keep fallback categories if backend isn't reachable yet
      }
    };
    loadHomepageData();
  }, []);

  const handleScheduleCTA = () => {
    if (isAuthenticated && user?.role === 'household') {
      navigate('/dashboard/household/schedule');
    } else if (isAuthenticated) {
      navigate('/login');
    } else {
      navigate('/register?role=household');
    }
  };

  const handleExploreCTA = () => {
    const el = document.getElementById('materials');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSendingContact(true);
    try {
      await api.post('/stats/contact', contactForm);
      showToast('Message sent! Our GreenLoop support team will reply soon.', 'success');
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.message || 'Could not send message', 'error');
    } finally {
      setSendingContact(false);
    }
  };

  const filteredRecyclers =
    selectedMaterialFilter === 'All'
      ? recyclers
      : recyclers.filter((r) => r.materialsAccepted?.includes(selectedMaterialFilter));

  return (
    <div id="home" className="min-h-screen flex flex-col bg-beige-100">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 text-white">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-leaf-400/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-leaf-200/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-leaf-200 text-xs font-semibold mb-6">
                <Leaf className="w-4 h-4 text-leaf-400" />
                Circular Waste Recycling Marketplace
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] font-display">
                Waste Less.{' '}
                <span className="text-leaf-400">Live Greener.</span>
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-beige-100/85 max-w-2xl leading-relaxed">
                Connect with trusted recyclers and scrap collectors. Schedule waste pickups and contribute to a cleaner environment.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleScheduleCTA}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-leaf-400 hover:bg-leaf-200 text-forest-950 font-bold text-base shadow-lg hover:shadow-xl transition-all cursor-pointer"
                >
                  <CalendarCheck className="w-5 h-5" />
                  Schedule a Pickup
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleExploreCTA}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-base transition-all cursor-pointer"
                >
                  Explore Marketplace
                </button>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg pt-8 border-t border-white/15">
                <div>
                  <p className="text-2xl font-extrabold text-leaf-400 font-display">
                    {publicStats.totalKgRecycled} kg
                  </p>
                  <p className="text-xs text-beige-200/75 mt-0.5">Waste Diverted</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white font-display">
                    {publicStats.completedPickupsCount}
                  </p>
                  <p className="text-xs text-beige-200/75 mt-0.5">Pickups Completed</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-leaf-200 font-display">
                    {publicStats.partnerRecyclers}
                  </p>
                  <p className="text-xs text-beige-200/75 mt-0.5">Verified Recyclers</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl animate-float-slow">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-leaf-200">
                      Live Recycling Flow
                    </p>
                    <h3 className="text-xl font-bold text-white mt-1">
                      Three-Way Green Ecosystem
                    </h3>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-leaf-400 text-forest-950 flex items-center justify-center">
                    <Recycle className="w-6 h-6" />
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    {
                      step: '01',
                      title: 'Households Schedule',
                      desc: 'Book doorstep pickups for sorted plastics, paper, e-waste, and metals.',
                      icon: CalendarCheck,
                    },
                    {
                      step: '02',
                      title: 'Scrap Collectors Collect',
                      desc: 'Verified local collectors accept requests and provide real-time status updates.',
                      icon: Truck,
                    },
                    {
                      step: '03',
                      title: 'Recycling Companies Process',
                      desc: 'Partner facilities claim collected materials and transform waste into resources.',
                      icon: Factory,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.step}
                        className="flex items-start gap-4 p-4 rounded-2xl bg-forest-950/60 border border-white/10"
                      >
                        <div className="w-10 h-10 rounded-xl bg-leaf-400/20 text-leaf-400 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-leaf-400">{item.step}</span>
                            <h4 className="font-bold text-sm text-white">{item.title}</h4>
                          </div>
                          <p className="text-xs text-beige-200/80 mt-1 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT GREENLOOP */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-leaf-100 text-forest-900 text-xs font-bold uppercase tracking-wider">
                About GreenLoop
              </span>
              <h2 className="mt-4 text-3xl sm:text-4xl font-extrabold text-forest-950 font-display leading-tight">
                Closing the loop between homes, collectors, and recyclers.
              </h2>
              <p className="mt-4 text-base text-stone-600 leading-relaxed">
                Traditional recycling often breaks down because households lack convenient pickup scheduling, local scrap collectors lack centralized demand, and recycling companies struggle to source clean, sorted materials.
              </p>
              <p className="mt-4 text-base text-stone-600 leading-relaxed">
                GreenLoop solves this coordination gap with role-specific digital dashboards, transparent pickup tracking from doorstep to processing plant, and verified community participation.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Verified collector assignment with zero duplicate claims',
                  'Real-time 6-stage pickup status tracking',
                  'Direct material handoff to certified recycling plants',
                  'Measurable CO₂ emission reduction metrics',
                ].map((point) => (
                  <div key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-forest-700 shrink-0 mt-0.5" />
                    <span className="text-sm font-medium text-forest-900">{point}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className="bg-beige-100 rounded-3xl p-6 border border-beige-300">
                <div className="w-12 h-12 rounded-2xl bg-forest-900 text-leaf-100 flex items-center justify-center mb-4">
                  <Leaf className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-forest-950">Eco-First Design</h3>
                <p className="text-sm text-stone-600 mt-2">
                  Built to maximize material recovery and minimize landfill contamination.
                </p>
              </div>
              <div className="bg-leaf-100/70 rounded-3xl p-6 border border-leaf-200 mt-6">
                <div className="w-12 h-12 rounded-2xl bg-forest-700 text-white flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-forest-950">Trusted Network</h3>
                <p className="text-sm text-stone-700 mt-2">
                  Role-based access control ensures safe, accountable handoffs at every stage.
                </p>
              </div>
              <div className="bg-leaf-50 rounded-3xl p-6 border border-leaf-200">
                <div className="w-12 h-12 rounded-2xl bg-forest-800 text-leaf-100 flex items-center justify-center mb-4">
                  <Truck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-forest-950">Fast Dispatch</h3>
                <p className="text-sm text-stone-600 mt-2">
                  Collectors claim open neighborhood requests in one click and update routes live.
                </p>
              </div>
              <div className="bg-beige-200/70 rounded-3xl p-6 border border-beige-300 mt-6">
                <div className="w-12 h-12 rounded-2xl bg-forest-900 text-leaf-200 flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-forest-950">Data Transparency</h3>
                <p className="text-sm text-stone-600 mt-2">
                  Every kilogram collected and processed is tracked in MongoDB in real time.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 bg-beige-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-block px-3.5 py-1 rounded-full bg-leaf-100 text-forest-900 text-xs font-bold uppercase tracking-wider">
              How It Works
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-forest-950 font-display">
              Simple Steps to Smarter Recycling
            </h2>
            <p className="mt-3 text-stone-600">
              Whether you are clearing household recyclables, collecting scrap, or operating a processing plant, GreenLoop streamlines every step.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: '01',
                title: 'Create Your Account',
                desc: 'Register as a Household, Scrap Collector, or Recycling Company in under a minute.',
                icon: Sparkles,
              },
              {
                num: '02',
                title: 'Schedule a Pickup',
                desc: 'Choose your waste category, estimate weight in kg, and select your preferred date & time slot.',
                icon: CalendarCheck,
              },
              {
                num: '03',
                title: 'Collector Dispatch',
                desc: 'A nearby scrap collector accepts your request exclusively and updates live pickup progress.',
                icon: Truck,
              },
              {
                num: '04',
                title: 'Recycle & Track Impact',
                desc: 'Recycling companies receive sorted batches, process materials, and log environmental savings.',
                icon: Factory,
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="bg-white rounded-3xl p-6 border border-beige-300 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-leaf-100 text-forest-900 flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-3xl font-extrabold text-beige-300 font-display">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-forest-950">{step.title}</h3>
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TYPES OF RECYCLABLE WASTE & MARKETPLACE EXPLORER */}
      <section id="materials" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-leaf-100 text-forest-900 text-xs font-bold uppercase tracking-wider">
                Recyclable Materials
              </span>
              <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-forest-950 font-display">
                Accepted Waste Categories & Marketplace
              </h2>
              <p className="mt-2 text-stone-600 max-w-2xl">
                Select a material category to explore what can be recycled and filter active partner recycling companies.
              </p>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-900 text-white text-sm font-semibold hover:bg-forest-800 transition-colors self-start"
            >
              Start Recycling
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat) => {
              const isSelected = selectedMaterialFilter === cat.name;
              return (
                <button
                  key={cat._id || cat.name}
                  type="button"
                  onClick={() =>
                    setSelectedMaterialFilter(isSelected ? 'All' : cat.name)
                  }
                  className={`text-left rounded-2xl p-5 border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-forest-900 text-white border-forest-900 shadow-lg'
                      : 'bg-beige-100/70 hover:bg-leaf-50 border-beige-300 text-forest-950'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base">{cat.name}</h3>
                    <Recycle
                      className={`w-5 h-5 ${
                        isSelected ? 'text-leaf-400' : 'text-forest-700'
                      }`}
                    />
                  </div>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isSelected ? 'text-beige-100/85' : 'text-stone-600'
                    }`}
                  >
                    {cat.description}
                  </p>
                  {cat.examples?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {cat.examples.slice(0, 3).map((ex) => (
                        <span
                          key={ex}
                          className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                            isSelected
                              ? 'bg-white/15 text-leaf-100'
                              : 'bg-white text-forest-800 border border-beige-300'
                          }`}
                        >
                          {ex}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Partner Recycling Companies Preview */}
          <div className="mt-12 bg-beige-100 rounded-3xl p-6 sm:p-8 border border-beige-300">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-xl font-bold text-forest-950 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-forest-700" />
                  Marketplace Recycling Partners
                  {selectedMaterialFilter !== 'All' && (
                    <span className="text-sm font-medium text-forest-700">
                      (Filtered by {selectedMaterialFilter})
                    </span>
                  )}
                </h3>
                <p className="text-sm text-stone-600 mt-1">
                  Registered recycling facilities ready to process sorted material streams.
                </p>
              </div>
              {selectedMaterialFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedMaterialFilter('All')}
                  className="text-xs font-semibold px-3.5 py-1.5 rounded-xl bg-white border border-beige-300 text-forest-900 hover:bg-beige-200"
                >
                  Show All Materials
                </button>
              )}
            </div>

            {filteredRecyclers.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center text-sm text-stone-600 border border-beige-200">
                No registered recycling companies match this filter yet.{' '}
                <Link to="/register?role=recycler" className="text-forest-800 font-semibold underline">
                  Register as a Recycling Company
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredRecyclers.map((rec) => (
                  <div
                    key={rec._id}
                    className="bg-white rounded-2xl p-5 border border-beige-200 shadow-xs"
                  >
                    <h4 className="font-bold text-forest-950">{rec.companyName}</h4>
                    <p className="text-xs text-stone-500 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                      {rec.address}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(rec.materialsAccepted || []).map((mat) => (
                        <span
                          key={mat}
                          className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-leaf-100 text-forest-900"
                        >
                          {mat}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ENVIRONMENTAL IMPACT STATISTICS */}
      <section className="py-20 bg-forest-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/10 text-leaf-200 text-xs font-bold uppercase tracking-wider">
              Environmental Impact
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold font-display">
              Real-Time Sustainability Metrics
            </h2>
            <p className="mt-3 text-beige-100/80 text-sm sm:text-base">
              Live statistics calculated directly from completed pickups and verified recycling batches in our database.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                label: 'Total Waste Recycled',
                value: `${publicStats.totalKgRecycled} kg`,
                desc: 'Diverted from landfills',
              },
              {
                label: 'Estimated CO₂ Saved',
                value: `${publicStats.co2SavedKg} kg`,
                desc: 'Greenhouse gas emissions prevented',
              },
              {
                label: 'Completed Pickups',
                value: publicStats.completedPickupsCount,
                desc: 'Verified household collections',
              },
              {
                label: 'Active Collectors & Recyclers',
                value: publicStats.activeCollectors + publicStats.partnerRecyclers,
                desc: `${publicStats.householdsServed} households served`,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-3xl p-6 text-center"
              >
                <p className="text-3xl sm:text-4xl font-extrabold text-leaf-400 font-display">
                  {stat.value}
                </p>
                <p className="mt-2 font-bold text-white">{stat.label}</p>
                <p className="mt-1 text-xs text-leaf-200/80">{stat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS OF USING THE PLATFORM */}
      <section className="py-20 bg-beige-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-block px-3.5 py-1 rounded-full bg-leaf-100 text-forest-900 text-xs font-bold uppercase tracking-wider">
              Platform Benefits
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-forest-950 font-display">
              Built for Every Participant in the Loop
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                role: 'For Households',
                icon: Clock,
                points: [
                  'Schedule doorstep pickups in under 60 seconds',
                  'Track collection status from Pending to Completed',
                  'Choose exact date, time slot, and waste category',
                  'View full pickup history & impact summary',
                ],
              },
              {
                role: 'For Scrap Collectors',
                icon: Truck,
                points: [
                  'Browse available neighborhood pickups with weights',
                  'Exclusive atomic acceptance prevents double-booking',
                  'Step-by-step collection workflow updates',
                  'Manage active routes and completed collection logs',
                ],
              },
              {
                role: 'For Recycling Companies',
                icon: Factory,
                points: [
                  'Source pre-categorized recyclable material batches',
                  'Filter available materials by category and quantity',
                  'Track processing from Accepted to Recycled',
                  'Maintain complete material recovery history',
                ],
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.role}
                  className="bg-white rounded-3xl p-7 border border-beige-300 shadow-sm"
                >
                  <div className="w-12 h-12 rounded-2xl bg-forest-900 text-leaf-100 flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-forest-950">{card.role}</h3>
                  <ul className="mt-4 space-y-3">
                    {card.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-sm text-stone-600">
                        <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <span className="inline-block px-3.5 py-1 rounded-full bg-leaf-100 text-forest-900 text-xs font-bold uppercase tracking-wider">
                Get in Touch
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-forest-950 font-display">
                Have Questions About Recycling or Partnering?
              </h2>
              <p className="mt-3 text-stone-600 text-sm leading-relaxed">
                Reach out to our operations team for municipal partnerships, bulk commercial waste pickups, or collector onboarding support.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-beige-100 border border-beige-200">
                  <Mail className="w-5 h-5 text-forest-800" />
                  <div>
                    <p className="text-xs font-semibold text-stone-500">Email Support</p>
                    <p className="text-sm font-bold text-forest-950">support@greenloop.eco</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-beige-100 border border-beige-200">
                  <Phone className="w-5 h-5 text-forest-800" />
                  <div>
                    <p className="text-xs font-semibold text-stone-500">Helpline</p>
                    <p className="text-sm font-bold text-forest-950">+1 (555) 234-8910</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-beige-100 border border-beige-200">
                  <MapPin className="w-5 h-5 text-forest-800" />
                  <div>
                    <p className="text-xs font-semibold text-stone-500">Headquarters</p>
                    <p className="text-sm font-bold text-forest-950">100 Eco Plaza, Green City</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                className="bg-beige-100 rounded-3xl p-6 sm:p-8 border border-beige-300 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="Alex Morgan"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="alex@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                    placeholder="Collector partnership inquiry"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Tell us how we can help..."
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sendingContact}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-sm font-semibold transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {sendingContact ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
