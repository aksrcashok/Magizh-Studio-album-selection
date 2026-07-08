import { Photo, Client } from '../types';

export const ALL_PHOTOS: Photo[] = [
  {
    id: 'p1',
    name: 'IMG_2023_JAIPUR_001.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC9XpPt4SJc0NDbT8xiNHGyGB9kfpwW879T94CsM5YT8ms8xI-kkgYrVH_MWaJNEqtKrL_2S1EUCx4Im14hpqNU8RZ-wk7v_IEqcqtpbc2dvqxvGMRfQp93m7AC0aAj5pPxyVLMdmDve7NDxKWnJC47TMTYNOntH8jaUy86hsPXu-2Zu1LICGcXSwXUho12CIPvm3Pf3dmdtuhDJMr0ivUIrXZe_x9EY-fbpvWqMpTnmECwx-9Z8JI85g',
    size: '245kb',
    category: 'Engagement',
    status: 'pending'
  },
  {
    id: 'p2',
    name: 'IMG_2023_JAIPUR_002.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuACa2uYhRXb2J2mf-dcmF7zrkXHxBWkSGFtLWDCAvqY5c9OFZNpf6WkbRPBAu35mgt4-01Pp1gS9pusSNC0pY2fiv-LJa0W9EsRDAz_GLPWwAK2DThdnmj6e7rGSBfnA9kuYPN1OBRUpvHe1dmJDBKV-0sna-3im03gH2_8qCufM0e3gMlAJBymtDUtD8rqmGKGVgBW5S8HmUX9ejQx9fS5Dm3UHj6jtKQ0plIi03VV3RfPiGN5D9qrrA',
    size: '289kb',
    category: 'Wedding',
    status: 'pending'
  },
  {
    id: 'p3',
    name: 'IMG_2023_JAIPUR_003.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAoBiA4lLigWNkp_KhVTt4kbEPvmukAo_vKkQazPCBhaFizeKVIrsBGdC5lKYSlTwn4bYx4X-LJaPl0IEOzWcV6xhGqDprkTY733KiRs61tM-S4EvNkc-1tnAtnjfTHsEODf7peawk8GOYkkVdv3Y7JaRgIeiH9kt6UtkNgmdfcGyWTVDUKv4XUwWMB4tTEZuYqKsL0OVR4e8BjDZ8VPUVPOKoP2Gr55dO8SU6daEtv__SIz_NbMRrIWQ',
    size: '212kb',
    category: 'Reception',
    status: 'pending'
  },
  {
    id: 'p4',
    name: 'IMG_2023_JAIPUR_004.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB-meaEAjQEbCea_Wdl0Bkl9PGTXJgJpuvb7eJh6YXelcUq7oWs-305NhBFSrs5rIhI-VJmYr9LFLREqYgyjOJmidB_IsdVWwX4J0g7FEpcmf2a3Zq_JVN1Eoth-GzMCQrNpBPkwNfr7ABidqIK9402KRntKoeC_lyeCKH5Z2l2HK33vGzNzsXYDie7k3MkfAmEo4kLLZS0LVce8eMUVWXKlnvquqrhsMV5W9KvHTlI3-E1r7M3qe7IVw',
    size: '267kb',
    category: 'Seer',
    status: 'pending'
  },
  {
    id: 'p5',
    name: 'IMG_2023_JAIPUR_005.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDoSZqD8hkKt68VD2eqPZD1MvpHNPHIfrJJgQIw3HTNOFCneaDkNTmksMOAk8ECr9QP-Tf-ZCv8wHUjIcwC3rimG4b4n3yvwtRvBtUXAKoGQNEqjQouEcB_duvAIbcmt22G3t0KTe5MUzwNW2pTg3VZ91y4IpJaTRw5pLXhi5cXM6bsC_rbsU6FJZypZdxN8lEAZEQ-ZOj5MY7lrZuK5ZXDZi7q3W_TXRHzbtdjeYrU7Sc3MUKYe0xnhw',
    size: '301kb',
    category: 'Engagement',
    status: 'pending'
  },
  {
    id: 'p6',
    name: 'IMG_2023_JAIPUR_006.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDPviok4RS9kzxsL9EWrbADDeisW97d-XNrNVzv8HuUTj66GWKZx0-7QcL308zy8v5w-7gQJ6OCtkvW4RgB2pXZCqitVVUZIQmGaM9UapVOs5gEMwhNb4yp8UN9AndZqyWi7tO8IPDjeA5gTNjGb4_LnGdq1ATNVvlO5R4EJofQA6jmkAPH6dt1IusQNaHrUCaQmfASmFlutErrCHdkPFOrUfQosSJyZHonIFHaMgxdn2JdNG7KPCfwlA',
    size: '245kb',
    category: 'Wedding',
    status: 'pending'
  },
  {
    id: 'p7',
    name: 'IMG_2023_JAIPUR_007.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCh0Q0ACDhXxB7qurioiuihoDqS1TXyNZrHHPaTf0FWlqCfCMbK1j_5KY4j-1Arn0qAPYagrj1x8jP0k5C4Yxoborf6YOw9ztgm4u2sshILPORR6KIT5c8umPDwVGDDVySZIpOdYQ7NlvTyeLSrDHyHXtrgV345BkdLuj3x5541UbZzkyfboXxeJnAscgkgZ3f2tUA9HVo52_H57seMZSNZUUf9ammVRu-ileE1FZFPaFKz6qf3xpbjsA',
    size: '289kb',
    category: 'Wedding',
    status: 'pending'
  },
  {
    id: 'p8',
    name: 'IMG_2023_JAIPUR_008.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAzg0gBn7DslH5tm3XYBU5hc-mC1tKLuF8ZVpwapopYoirjljKYxi8MJEWSWpY_mno8StKRcfInLqYt2a9gpSEFXibHY8LgZJFSEXM3p7UehM1VAEOhEpzctRUqAkAweLe0PQonoNT4ebtw8oGdo7BpqPypyibR_ZlExKEJEnWnUL0JcpL1HW_iGwQQDkHa9vDVoqN1XuQmCWSXaPyEMBpdpeCXXWd9brVAaUlYQydYgF6pSXNQbvkzYg',
    size: '212kb',
    category: 'Reception',
    status: 'pending'
  },
  {
    id: 'p9',
    name: 'IMG_2023_JAIPUR_009.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD594Gkl72LnC5Dpeop3gZ8w4u50HTf0P8uG6tUmQ1GL2uWMPH1821ZVT2ydBScHGvfuzfw8t9hrXdFBA0RYYSalXb2rlLW4MgdCkVGoazbD5DJzBusGpzWmOVWio_Fkq9SdpdZqXzNjIhYOl2gkSn5sCX5av8nsTTIv3ZRUADZ8_DvZdRDINIoWUMz0apqLCjCcqoaitcndlGlcWmQL-Cnv8kTcWJX7JOPYiWZ6oJX-IvNLKSH36K5Rg',
    size: '267kb',
    category: 'Seer',
    status: 'pending'
  },
  {
    id: 'p10',
    name: 'IMG_2023_JAIPUR_010.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD7wlx6qQ9SxmnP6jgJBslw4s_UO37dW3y-IRbu9pfPsgTNAuxoGzmXkqhDwxBhhWQYL7Cs7W-sVGg-OhfFGg6tpkPFft1YiEEyWKteGluX_MKWcFcSqyu5kFvSjhQe5dhIljxo8ccKhVWeGDqYa7QBDGESAIKBTLgwFKX53S49a9QzkKYLaHHuwTnGGqrVpnGRjcKJP4yRNQtuXbyUpafUttIyHXaWryHkpRRBKx_KqoWFk2w4pzgxHg',
    size: '301kb',
    category: 'Engagement',
    status: 'pending'
  },
  {
    id: 'p11',
    name: 'IMG_2023_JAIPUR_011.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBwGiZn5ylS_QUPda0dvU3p5duXyEmuIXK38U29wFHOyfiI9-qwHM5vC9oeHs1z3L4e-tRdIgFEqoxR3kR95kwKahWFJ_YRGkgDLQrrHhlg2tMXUuRddTqpdzfJ-MfX6vGWQn7at7jNLkBcfzDf-HsikbPRHBGmnGVJwWvvIPw5Lm_OWQcN1BV3_cYGDPPpWdhTis4INe5d_umTWgLeIxO9cVX_xuf6tEW7MPmUhrtiQev9QPlKNokoQA',
    size: '245kb',
    category: 'Reception',
    status: 'pending'
  },
  {
    id: 'p12',
    name: 'IMG_2023_JAIPUR_012.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDtN-eI3Wi09Ren6v5A3QVXnGEURTX5uNRAoZxw6oyfp_j9viWqp9tp81zR_wa0mLh9rFCeP8jeUlbjv190z-NW9qPEjTbazUuCm0XvUKcFCXscBJyVUs3RMt2Qq9EEjWdNqExuN5auYjKJtExmIZRfEMW-1EtxX199YCf-Snz2kuq8Njzgn7vsnJ12_HJc_jHpPoQveXzpptgNlFXB6hcoEl6ONxDOJiTEbQhlwlB3C6I4wEPn_QZ9Iw',
    size: '289kb',
    category: 'Seer',
    status: 'pending'
  },
  {
    id: 'p13',
    name: 'IMG_2023_JAIPUR_013.jpg',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDr-17CVG5SqIJ2KMRYYkQGH34b3mBVVP2pxbWInmJWH9h_pvjktd8XHaGIriQVjJuxXgcjs-FxdoBIGKUlNTgkF_cyI5hGU1gfxUF9tWg0g6Af_jzZuShTbjekBeBen2Q8cVh0brUKYVbq-UBSImidTODi_dEKM0fYvXX1TKk7kdiRDrySW5hrG1RXmtTUpZ9R5xI9iVlQzTTzFY37i4Pc0XlvKKylVv-sHgSAM0UNZSBslGwiJo7aSA',
    size: '212kb',
    category: 'Wedding',
    status: 'pending'
  }
];

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'c1',
    name: 'Aditi & Rohan',
    type: 'Wedding',
    location: 'Jaipur, Rajasthan',
    date: 'Dec 14, 2023',
    albumCode: 'ADR123',
    status: 'Selection Pending',
    photos: ALL_PHOTOS.map((p, i) => ({
      ...p,
      status: i < 5 ? 'selected' : i < 8 ? 'rejected' : 'pending'
    })),
    clientEmail: 'aksrcashok@gmail.com'
  },
  {
    id: 'c2',
    name: 'Priya & Vikram',
    type: 'Engagement',
    location: 'Chennai, Tamil Nadu',
    date: 'Nov 28, 2023',
    albumCode: 'PRV456',
    status: 'Submitted',
    photos: ALL_PHOTOS.map(p => ({ ...p, status: 'selected' })),
    clientEmail: 'aksrcashok@gmail.com'
  },
  {
    id: 'c3',
    name: 'Meera & Arjun',
    type: 'Pre-Wedding',
    location: 'Goa',
    date: 'Jan 05, 2024',
    albumCode: 'MAJ789',
    status: 'Selection Pending',
    photos: ALL_PHOTOS.map(p => ({ ...p, status: 'pending' })),
    clientEmail: 'aksrcashok@gmail.com'
  },
  {
    id: 'c4',
    name: 'Sneha & Rahul',
    type: 'Wedding',
    location: 'Mumbai, Maharashtra',
    date: 'Feb 12, 2024',
    albumCode: 'SNB012',
    status: 'Delayed',
    photos: ALL_PHOTOS.map(p => ({ ...p, status: 'pending' })),
    clientEmail: 'aksrcashok@gmail.com'
  }
];
