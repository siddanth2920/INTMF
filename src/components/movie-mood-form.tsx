import React, { useEffect, useState } from 'react';
import { Film, Tv, Calendar, Sparkles } from 'lucide-react';
import { supabase } from "../lib/superBaseClient";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";

interface FormData {
  genre: string;
  subgenre: string;
  year: string;
  type: string;
  country: string;
  ottPlatforms: string[];
}

interface SubmitStatus {
  type: 'success' | 'error';
  message: string;
}

interface GenreData {
  [key: string]: string[];
}
const MovieMoodForm: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    genre: '',
    subgenre: '',
    year: '',
    type: '',
    country: '',
    ottPlatforms: [] as string[]
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus | null>(null);
  const [showModal, setShowModal] = useState(false);

  const gradients = [
    'from-purple-500/20 to-pink-500/20 border-purple-400/30',
    'from-blue-500/20 to-cyan-500/20 border-blue-400/30',
    'from-green-500/20 to-emerald-500/20 border-green-400/30',
    'from-orange-500/20 to-red-500/20 border-orange-400/30',
    'from-indigo-500/20 to-purple-500/20 border-indigo-400/30'
  ];

  // Badge colors for ranking
  const badgeColors = [
    'bg-yellow-500 text-yellow-950',
    'bg-gray-300 text-gray-800',
    'bg-amber-600 text-amber-50',
    'bg-blue-500 text-blue-50',
    'bg-purple-500 text-purple-50'
  ];
  const rankLabels = ['🏆 Best Pick', '🥈 Runner Up', '🥉 Third Best', '💎 Great Choice', '⭐ Must Watch'];
  const genreData: GenreData = {
    crime: ['Detective', 'Heist', 'Gangster', 'Legal Drama', 'True Crime', 'Neo-Noir'],
    love: ['Romantic Comedy', 'Drama Romance', 'Teen Romance', 'Historical Romance', 'Musical Romance'],
    thriller: ['Psychological', 'Action Thriller', 'Mystery', 'Spy', 'Techno Thriller', 'Supernatural'],
    horror: ['Supernatural', 'Slasher', 'Psychological Horror', 'Found Footage', 'Gothic', 'Zombie'],
    action: ['Superhero', 'Martial Arts', 'Military', 'Spy Action', 'Adventure', 'Dystopian'],
    comedy: ['Slapstick', 'Dark Comedy', 'Parody', 'Sitcom Style', 'Romantic Comedy', 'Satire'],
    drama: ['Family Drama', 'Historical', 'Biographical', 'Social Issues', 'Coming of Age', 'Period Drama'],
    scifi: ['Space Opera', 'Cyberpunk', 'Time Travel', 'Dystopian', 'Alien', 'Post-Apocalyptic'],
    fantasy: ['Epic Fantasy', 'Urban Fantasy', 'Dark Fantasy', 'Sword & Sorcery', 'Magical Realism'],
    documentary: ['Nature', 'True Crime', 'Historical', 'Science', 'Biographical', 'Social Issues']
  };

  const ottPlatforms: string[] = [
    'Netflix', 'Amazon Prime', 'Disney+', 'Hotstar', 'HBO Max',
    'Apple TV+', 'Hulu', 'Paramount+', 'Zee5', 'SonyLIV',
    'Peacock', 'Discovery+'
  ];

  const contentTypes: string[] = ['Movie', 'Documentary', 'Series', 'Short Film'];
  const yearOptions: string[] = ['2025', '2024', '2023', '2022', '2021', '2020', '2010s', '2000s', '1990s', '1980s', '1970s', '1960s', '1950s'];
  const [recommendations, setRecommendations] = useState<string>("");
  const handleGenreChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newGenre = e.target.value;
    setFormData({
      ...formData,
      genre: newGenre,
      subgenre: ''
    });
  };

  const handleOTTToggle = (platform: string) => {
    setFormData(prev => ({
      ...prev,
      ottPlatforms: prev.ottPlatforms.includes(platform)
        ? prev.ottPlatforms.filter(p => p !== platform)
        : [...prev.ottPlatforms, platform]
    }));
  };
  //   const detectLocation = async () => {
  //   try {
  //     const res = await fetch("https://ipapi.co/json/");
  //     const data = await res.json();

  //     setFormData(prev => ({ ...prev, country: data.country_name }));
  //   } catch {
  //     setFormData(prev => ({ ...prev, country: "Unknown" }));
  //   }
  // };
  const detectLocation = async () => {
    try {
      // 1) ipinfo.io (free fallback, no key needed for basic info)
      // let res = await fetch("https://ipinfo.io/json?token=8e89f2c9c2662e");
      // if (res.ok) {
      //   const data = await res.json();
      //   setFormData(prev => ({ ...prev, country: data.country || "" }));
      //   return;
      // }

      // 2) ipapi.dev (unlimited basic)
      let res = await fetch("https://api.ipapi.is/");
      if (res.ok) {
        const data = await res.json();
        setFormData(prev => ({ ...prev, country: data.location?.country || "" }));
        return;
      }

      // 3) Cloudflare (fast globally)
      res = await fetch("https://cloudflare-ips.canmecloud.com/");
      if (res.ok) {
        const data = await res.json();
        setFormData(prev => ({ ...prev, country: data.country || "" }));
        return;
      }

      // 4) Default fallback
      setFormData(prev => ({ ...prev, country: "Unknown" }));

    } catch {
      setFormData(prev => ({ ...prev, country: "Unknown" }));
    }
  };

  useEffect(() => {

    detectLocation();
  }, [formData.genre]);

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (!formData.genre) {
      setSubmitStatus({ type: 'error', message: 'Please select a genre!' });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const payload = {
        genre: formData.genre,
        subgenre: formData.subgenre || null,
        year: formData.year || null,
        type: formData.type || null,
        ott_platforms: formData.ottPlatforms.length > 0 ? formData.ottPlatforms : null,
        country: formData.country || null,
        created_at: new Date().toISOString()
      };

      console.log('Form Payload:', payload);
      // TODO: Replace with Supabase integration
      // const { data, error } = await supabase
      //   .from('movie_requests')
      //   .insert([payload])
      //   .select();
      // if (error) throw error;
      // await fetch("https://hook.eu2.make.com/v7qt7zhh2aujfbq6qt1gl62uhkfag8y7", {
      //   method: "POST",
      //   headers: {
      //     "Content-Type": "application/json"
      //   },
      //   body: JSON.stringify(payload)
      // });
      const res = await fetch("https://hook.eu2.make.com/v7qt7zhh2aujfbq6qt1gl62uhkfag8y7", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      setRecommendations(text);
      setShowModal(true)
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSubmitStatus({
        type: 'success',
        message: '🎬 Your movie recommendations are being prepared!'
      });

      setTimeout(() => {
        setFormData({
          genre: '',
          subgenre: '',
          year: '',
          type: '',
          country: '',
          ottPlatforms: []
        });
        setSubmitStatus(null);
      }, 3000);

    } catch (error) {
      console.error('Submission error:', error);
      setSubmitStatus({
        type: 'error',
        message: 'Something went wrong. Please try again!'
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  const recList = recommendations
    ? recommendations.split("\n").filter(line => line.trim() !== "")
    : [];
  // useEffect(() => {
  //   if (recList.length > 0) {
  //     setShowModal(true);
  //   }
  // }, [recList]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-white-900 to-indigo-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="w-12 h-12 text-yellow-400 animate-pulse" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Movie for Your Mood!!
          </h1>
          <p className="text-purple-200">
            Tell us what you're in the mood for, and we'll find the perfect watch for you
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
          <div className="space-y-6">

            <div>
              <label className="block text-white font-semibold mb-2 flex items-center">
                <Film className="w-5 h-5 mr-2" />
                In the mood for... <span className="text-red-400 ml-1">*</span>
              </label>
              <select
                value={formData.genre}
                onChange={handleGenreChange}
                className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="" className="text-gray-800">Select a genre</option>
                {Object.keys(genreData).map(genre => (
                  <option key={genre} value={genre} className="text-gray-800">
                    {genre.charAt(0).toUpperCase() + genre.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {formData.genre && (
              <div>
                <label className="block text-white font-semibold mb-2">
                  More specifically...
                </label>
                <select
                  value={formData.subgenre}
                  onChange={(e) => setFormData({ ...formData, subgenre: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="" className="text-gray-800">Any subgenre</option>
                  {genreData[formData.genre].map(sub => (
                    <option key={sub} value={sub} className="text-gray-800">
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* <div>
              <label className="block text-white font-semibold mb-2 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                From year(s)
              </label>
              <select
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="" className="text-gray-800">Any year</option>
                {yearOptions.map(year => (
                  <option key={year} value={year} className="text-gray-800">
                    {year}
                  </option>
                ))}
              </select>
            </div> */}

            <div>
              <label className="block text-white font-semibold mb-2 flex items-center">
                <Tv className="w-5 h-5 mr-2" />
                I want to watch a...
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="" className="text-gray-800">Any type</option>
                {contentTypes.map(type => (
                  <option key={type} value={type} className="text-gray-800">
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-white font-semibold mb-3">
                My streaming subscriptions
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ottPlatforms.map(platform => (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => handleOTTToggle(platform)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${formData.ottPlatforms.includes(platform)
                      ? 'bg-purple-500 text-white shadow-lg scale-105'
                      : 'bg-white/20 text-white hover:bg-white/30'
                      }`}
                  >
                    {platform}
                  </button>
                ))}
              </div>
              <p className="text-purple-200 text-sm mt-2">
                {formData.ottPlatforms.length > 0
                  ? `${formData.ottPlatforms.length} platform${formData.ottPlatforms.length > 1 ? 's' : ''} selected`
                  : 'Select your available platforms (optional)'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !formData.genre}
              className={`w-full py-4 rounded-lg font-bold text-lg transition-all duration-300 ${isSubmitting || !formData.genre
                ? 'bg-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 shadow-lg'
                } text-white`}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Finding your perfect match...
                </span>
              ) : (
                '🎬 Surprise Me!!'
              )}
            </button>

            {submitStatus && (
              <div className={`p-4 rounded-lg text-center font-semibold ${submitStatus.type === 'success'
                ? 'bg-green-500/20 text-green-100 border border-green-500/50'
                : 'bg-red-500/20 text-red-100 border border-red-500/50'
                }`}>
                {submitStatus.message}
              </div>
            )}
            {recList.length > 0 && (
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="
     mt-6 px-8 py-3 rounded-full font-bold text-lg tracking-wide
  bg-black text-yellow-400 border border-yellow-400
  shadow-[inset_0_0_8px_rgba(255,255,255,0.2),_0_0_18px_rgba(255,223,70,0.5)]
  hover:bg-yellow-400 hover:text-black hover:shadow-[0_0_30px_rgba(255,223,70,0.9)]
  active:scale-[0.94] transition-all duration-300
  flex items-center justify-center gap-2
  mx-auto block">
                <span className="text-xl">▶️</span>
                Re-Open Picks
              </button>
            )}
          </div>
        </div>

        {/* <div className="mt-8 bg-yellow-500/10 backdrop-blur-lg rounded-lg p-6 border border-yellow-500/30">
          <h3 className="text-yellow-300 font-bold mb-2">🔧 Supabase Setup</h3>
          <p className="text-yellow-100 text-sm mb-2">
            <strong>Table Schema for movie_requests:</strong>
          </p>
          <pre className="bg-black/30 text-yellow-100 p-3 rounded text-xs overflow-x-auto">
{`genre TEXT NOT NULL
subgenre TEXT
year TEXT
type TEXT
ott_platforms TEXT[]
created_at TIMESTAMPTZ DEFAULT NOW()`}
          </pre>
        </div> */}
        {/* {recList.length > 0 && (
          <div className="mt-8 bg-yellow-500/10 backdrop-blur-lg rounded-lg p-6 border border-yellow-500/30">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'cornsilk' }}>Top Picks For You</h3>
            <ul className="space-y-3 text-gray-800">
              {recList.map((rec, i) => (
                <li
                  key={i}
                  className={`bg-gradient-to-r ${gradients[i]} backdrop-blur-sm p-5 rounded-2xl border-2 shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group`}
                >
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )} */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50">

            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setShowModal(false)}
            />

            {/* Modal */}
            <div
              className="relative w-full max-w-2xl p-8 bg-gradient-to-br from-slate-900/95 via-slate-800/95 to-slate-900/90 
             rounded-3xl shadow-[0_0_40px_rgba(255,215,0,0.2)] border border-yellow-500/40 
             animate-[scaleIn_0.25s_ease-out] min-h-[380px]"
            >

              {/* Close button */}
              <button
                className="absolute top-4 right-4 text-yellow-400 hover:text-yellow-200 text-2xl font-bold transition"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>

              {/* Title */}
              <h3 className="text-2xl font-bold mb-5 text-center text-yellow-300 tracking-wide flex justify-center items-center gap-2">
                <span className="text-3xl">🎬</span> Top Picks For You
              </h3>

              {/* Swiper */}
              <Swiper
                navigation={true}
                modules={[Navigation]}
                spaceBetween={20}
                slidesPerView={1}
                className="rounded-2xl relative"
              >
                {recList.map((rec, i) => (
                  <SwiperSlide key={i}>
                    <div
                      className={`rounded-2xl text-white text-lg font-medium text-center
              px-11 py-11 min-h-[240px] flex items-center justify-center 
              shadow-lg border border-white/10
              bg-gradient-to-br from-purple-500/30 via-indigo-500/30 to-blue-500/30
              backdrop-blur-sm`}
                    >
                      {rec}
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
              {/* Vintage TV Control Bar */}
              <div className="mt-6 flex items-center justify-center gap-6">

                {/* <button
    onClick={() => window.location.reload()}
    className="w-12 h-12 flex items-center justify-center rounded-full 
               bg-slate-300 text-black text-xl shadow-[0_0_10px_rgba(200,200,200,0.6)]
               hover:shadow-[0_0_18px_rgba(255,255,255,0.9)]
               hover:scale-110 active:scale-95 transition-all"
    title="Refresh"
  >
    🔄
  </button> */}

                <button
                  onClick={() => setShowModal(false)}
                  className="w-12 h-12 flex items-center justify-center rounded-full 
               bg-red-400 text-white text-xl shadow-[0_0_10px_rgba(255,100,100,0.6)]
               hover:shadow-[0_0_18px_rgba(255,100,100,0.9)]
               hover:scale-110 active:scale-95 transition-all"
                  title="Power Off"
                >
                  ⏻
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default MovieMoodForm;