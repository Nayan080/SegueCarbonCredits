// Only public, browser-safe settings belong here. Never put service-role keys in this file.
const config = {
  supabaseUrl: '', // e.g. https://project-ref.supabase.co
  supabaseAnonKey: '', // Supabase publishable/anon key; protected by database RLS
  contactEmail: 'info@segueit.com',
  contactRegions: [
    {
      name: 'India',
      phones: [{ number: '+919211478018', label: '+91 92114 78018' }],
      offices: [
        '22, Ground Floor, Shakti Khand-4, Indirapuram, Ghaziabad, Uttar Pradesh 201010',
        'F-102, Krishna Apra, Vijay Laxmi Pandit Marg, Niti Khand 3, Indirapuram, Ghaziabad, Uttar Pradesh 201014',
      ],
    },
    {
      name: 'Australia',
      phones: [
        { number: '+61251400001', label: '+61 2 5140 0001' },
        { number: '+61449026309', label: '+61 449 026 309' },
      ],
      offices: ['Gungahlin Business District, Market Place, Gungahlin, ACT 2912'],
    },
  ],
  socialLinks: [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/segue-it/posts/' },
    { name: 'Instagram', url: 'https://www.instagram.com/segueit' },
    { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61593567777024&sk=reels_tab' },
  ],
  whatsappNumber: '',
};

export default config;
