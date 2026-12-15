import type { ProjectSystem } from "@/data/projects";

export const projectSystems: Record<string, ProjectSystem> = {
  shiftingfront: {
    overview:
      "The campaign and battle run in the browser and save to the player’s device. Online skirmishes add a stateless app API and Peerovo for connection setup; they do not move campaign saves to a server.",
    blocks: [
      {
        id: "game",
        name: "Game screens",
        description:
          "Menus, briefings, battlefield controls, and the Canvas view.",
        technologies: ["Next.js", "React", "TypeScript", "Canvas 2D"],
      },
      {
        id: "simulation",
        name: "Campaign and simulation",
        description:
          "A seed generates the campaign; the simulation processes player orders and each battle tick.",
        technologies: [
          "TypeScript",
          "Deterministic generation",
          "Game simulation",
        ],
      },
      {
        id: "saves",
        name: "Local saves",
        description:
          "Campaign saves and progress stay on the device, with a local storage fallback.",
        technologies: ["IndexedDB", "localStorage"],
      },
      {
        id: "multiplayer",
        name: "Online skirmish API",
        description:
          "Stateless routes authorize rooms and request short lived peer credentials.",
        technologies: ["Next.js Route Handlers", "Peerovo"],
      },
      {
        id: "peers",
        name: "Player connections",
        description:
          "Players exchange game state over host coordinated browser connections.",
        technologies: ["PeerJS", "WebRTC"],
      },
    ],
    flows: [
      {
        from: "game",
        to: "simulation",
        label: "Orders update the campaign state",
      },
      {
        from: "simulation",
        to: "saves",
        label: "Progress autosaves on this device",
      },
      {
        from: "game",
        to: "multiplayer",
        label: "Online rooms request scoped credentials",
      },
      {
        from: "multiplayer",
        to: "peers",
        label: "Peer tickets set up browser connections",
      },
    ],
  },
  visitoring: {
    overview:
      "A small browser tracker sends page views and custom events to Visitoring. The collector reduces identifying detail before saving analytics in PostgreSQL; Perminister handles sign in and project access.",
    blocks: [
      {
        id: "tracker",
        name: "Website tracker",
        description:
          "Embedded on a site to record page views and custom events without cookies.",
        technologies: ["JavaScript", "Visitoring package"],
      },
      {
        id: "collector",
        name: "Event collector",
        description:
          "Checks the site key, respects Do Not Track, and removes query strings and raw IPs from stored events.",
        technologies: ["Next.js Route Handlers", "TypeScript"],
      },
      {
        id: "dashboard",
        name: "Analytics dashboard",
        description:
          "Reads event data to show traffic, page, referrer, device, and region reports.",
        technologies: ["Next.js", "TypeScript"],
      },
      {
        id: "database",
        name: "Analytics database",
        description:
          "Stores projects, sites, access limits, and privacy reduced analytics events.",
        technologies: ["PostgreSQL", "Nanogres workload identity"],
      },
      {
        id: "identity",
        name: "Identity and access",
        description:
          "Owns user credentials, sessions, organization membership, and project grants.",
        technologies: ["Perminister", "OpenID Connect"],
      },
    ],
    flows: [
      { from: "tracker", to: "collector", label: "Page views and events" },
      {
        from: "collector",
        to: "database",
        label: "Privacy reduced event records",
      },
      { from: "dashboard", to: "database", label: "Filtered report queries" },
      {
        from: "dashboard",
        to: "identity",
        label: "Sign in and project permissions",
      },
    ],
  },
  postparticle: {
    overview:
      "Editors work with private drafts and publish stable content snapshots to S3 compatible storage. Perminister owns accounts, sessions, and project access. Published content is available through the API and typed client.",
    blocks: [
      {
        id: "workspace",
        name: "Editorial workspace",
        description:
          "Creates drafts, revisions, articles, media, and named JSON documents.",
        technologies: ["Next.js", "React", "TypeScript"],
      },
      {
        id: "access",
        name: "Identity and project access",
        description:
          "Central account sign in and organization scoped project grants.",
        technologies: ["Perminister", "OpenID Connect"],
      },
      {
        id: "storage",
        name: "Content object storage",
        description:
          "Stores source events, snapshots, indexes, private originals, and public media copies; no database is used.",
        technologies: ["S3 compatible storage", "DigitalOcean Spaces"],
      },
      {
        id: "client",
        name: "Published content API",
        description:
          "Serves published only content to sites through a typed Next.js client.",
        technologies: ["HTTP API", "Next.js client"],
      },
    ],
    flows: [
      {
        from: "workspace",
        to: "access",
        label: "Checks the active account and project grant",
      },
      {
        from: "workspace",
        to: "storage",
        label: "Writes drafts, revisions, and published snapshots",
      },
      {
        from: "client",
        to: "storage",
        label: "Reads public content and media",
      },
    ],
  },
  perminister: {
    overview:
      "Perminister centralizes identity, organization membership, and scoped product permissions. Connected apps check sessions and grants through its consumer APIs. Hosted storage uses a single writer; customer managed deployments can use PostgreSQL or S3 compatible storage.",
    blocks: [
      {
        id: "identity",
        name: "Identity platform",
        description:
          "Manages accounts, credentials, sessions, recovery, and organization membership.",
        technologies: ["Next.js", "TypeScript", "OpenID Connect"],
      },
      {
        id: "permissions",
        name: "Product permissions",
        description:
          "Issues product, project, and organization scoped grants for connected apps.",
        technologies: ["OAuth 2.0", "Consumer API"],
      },
      {
        id: "storage",
        name: "Hosted identity storage",
        description:
          "Vercel reads from a read only Spaces key; writes pass through a same origin proxy to the single Railway writer. Self hosted deployments use a separate PostgreSQL or S3 profile.",
        technologies: [
          "DigitalOcean Spaces",
          "PostgreSQL",
          "S3 compatible storage",
        ],
      },
    ],
    flows: [
      {
        from: "identity",
        to: "storage",
        label: "Persists accounts, sessions, and platform records",
      },
      {
        from: "permissions",
        to: "identity",
        label: "Grants are checked against the signed in account",
      },
      {
        from: "identity",
        to: "permissions",
        label: "Connected apps validate sessions and scoped grants",
      },
    ],
  },
  repnix: {
    overview:
      "RepNix inspects an existing repository, recommends missing guardrails without duplicating checks, and runs the checks a maintainer has selected through one health command.",
    blocks: [
      {
        id: "cli",
        name: "Command line interface",
        description:
          "Starts an audit, setup plan, or health check in the target repository.",
        technologies: ["Node.js", "TypeScript", "CLI"],
      },
      {
        id: "inventory",
        name: "Repository inventory",
        description:
          "Reads manifests, lockfiles, scripts, configuration, and CI to find existing checks and gaps.",
        technologies: ["Read only repository analysis"],
      },
      {
        id: "providers",
        name: "Selected check providers",
        description:
          "Runs the repository’s configured checks together and reports the results.",
        technologies: ["Health providers", "CI workflows"],
      },
    ],
    flows: [
      {
        from: "cli",
        to: "inventory",
        label: "Audit reads the current repository setup",
      },
      {
        from: "inventory",
        to: "providers",
        label: "Chosen recommendations become configured checks",
      },
      {
        from: "cli",
        to: "providers",
        label: "Health command runs selected checks",
      },
    ],
  },
  hostpresent: {
    overview:
      "Host Present manages room roles and room credentials, then asks Peerovo for signaling and ICE settings. Browsers carry media, chat, and room state over WebRTC; recordings are created and saved locally.",
    blocks: [
      {
        id: "room",
        name: "Meeting room",
        description:
          "Presents the host stage, attendee modes, chat, and media controls.",
        technologies: ["Next.js", "React", "TypeScript"],
      },
      {
        id: "room-api",
        name: "Room API",
        description:
          "Signs room credentials, chooses peer IDs, and requests scoped peer tickets.",
        technologies: ["Next.js Route Handlers", "Peerovo client"],
      },
      {
        id: "peerovo",
        name: "Connection service",
        description:
          "Admits peers and supplies PeerJS signaling, ICE settings, and temporary TURN credentials.",
        technologies: ["Peerovo", "PeerJS", "coturn"],
      },
      {
        id: "media",
        name: "Browser room connections",
        description:
          "Carries media and authenticated data between participants; TURN relays when a direct path fails.",
        technologies: ["WebRTC", "WebRTC data channels"],
      },
      {
        id: "recording",
        name: "Local recording",
        description: "Records and exports meeting media in the browser.",
        technologies: ["MediaRecorder", "Origin Private File System"],
      },
    ],
    flows: [
      { from: "room", to: "room-api", label: "Room actions and host policy" },
      {
        from: "room-api",
        to: "peerovo",
        label: "Room API requests peer tickets",
      },
      {
        from: "peerovo",
        to: "media",
        label: "Signaling and ICE settings establish WebRTC",
      },
      {
        from: "room",
        to: "recording",
        label: "Host records and saves locally",
      },
    ],
  },
  zakamurai: {
    overview:
      "The IDE edits projects stored in the browser. Compatible devices can run local AI with WebGPU; builds use browser based tools, and a separate origin isolates live previews from the editor.",
    blocks: [
      {
        id: "ide",
        name: "Browser IDE",
        description:
          "Combines the file tree, editor, diff review, logs, and preview controls.",
        technologies: ["Next.js", "React", "TypeScript"],
      },
      {
        id: "ai",
        name: "Local AI assistant",
        description:
          "Runs a supported model on the device and proposes reviewable code changes.",
        technologies: ["WebLLM", "WebGPU", "Web Workers"],
      },
      {
        id: "build",
        name: "Browser build runtime",
        description:
          "Builds supported projects and sends compiled output to the preview.",
        technologies: ["almostnode", "esbuild-wasm", "WebAssembly"],
      },
      {
        id: "storage",
        name: "Local project storage",
        description:
          "Persists work in browser storage with a localStorage fallback.",
        technologies: ["IndexedDB", "localStorage"],
      },
      {
        id: "preview",
        name: "Isolated live preview",
        description:
          "Runs on a separate origin in production to isolate preview code from the IDE.",
        technologies: ["Browser runtime", "Separate origin"],
      },
    ],
    flows: [
      { from: "ide", to: "storage", label: "Edits persist on this device" },
      {
        from: "ide",
        to: "ai",
        label: "Optional prompts produce reviewable diffs",
      },
      {
        from: "ide",
        to: "build",
        label: "Build compiles the proposed project files",
      },
      {
        from: "build",
        to: "preview",
        label: "Compiled output runs in isolation",
      },
    ],
  },
  peerovo: {
    overview:
      "An application backend remains responsible for user identity, rooms, and admission policy. It exchanges its server only project key for peer tickets; browsers use those tickets for signaling and request ICE settings from Peerovo.",
    blocks: [
      {
        id: "app",
        name: "Connected app backend",
        description:
          "Authenticates users, decides who may join, and selects session and peer IDs.",
        technologies: ["Application API", "Server only project key"],
      },
      {
        id: "tickets",
        name: "Ticket and admission API",
        description:
          "Issues signed tickets bound to one project, session, and exact peer ID.",
        technologies: ["Node.js", "Express", "Signed tickets"],
      },
      {
        id: "signaling",
        name: "Peer signaling",
        description:
          "Checks ticket claims and admits the matching peer to PeerJS signaling.",
        technologies: ["PeerJS", "WebSocket"],
      },
      {
        id: "ice",
        name: "ICE and TURN configuration",
        description:
          "Returns public STUN settings and temporary relay credentials for difficult networks.",
        technologies: ["WebRTC ICE", "coturn"],
      },
      {
        id: "browser",
        name: "Browser peers",
        description:
          "Use signaling to find each other, then try a direct WebRTC path before TURN relay.",
        technologies: ["PeerJS", "WebRTC"],
      },
    ],
    flows: [
      {
        from: "app",
        to: "tickets",
        label: "Authorized backend requests peer tickets",
      },
      {
        from: "tickets",
        to: "signaling",
        label: "Bound ticket controls signaling admission",
      },
      {
        from: "tickets",
        to: "ice",
        label: "Browser requests ICE configuration",
      },
      {
        from: "signaling",
        to: "browser",
        label: "Peer discovery enables a WebRTC connection",
      },
      {
        from: "ice",
        to: "browser",
        label: "Direct path or temporary TURN relay",
      },
    ],
  },
  nanogres: {
    overview:
      "The browser talks to the Nanogres dashboard. Server functions check Perminister identity and organization permissions, then call the VPS API; PostgreSQL stays private on the VPS behind the proxy and PgBouncer.",
    blocks: [
      {
        id: "dashboard",
        name: "Database dashboard",
        description:
          "Shows the database catalog, SQL studio, access roles, backups, and server health.",
        technologies: ["Next.js", "TypeScript", "Vercel"],
      },
      {
        id: "identity",
        name: "Identity and permissions",
        description:
          "Provides sign in and checks organization scoped Nanogres grants.",
        technologies: ["Perminister", "OpenID Connect"],
      },
      {
        id: "api",
        name: "VPS management API",
        description:
          "Receives scoped server requests through HTTPS and an authenticated proxy.",
        technologies: ["Python", "Nginx", "HTTPS"],
      },
      {
        id: "database",
        name: "PostgreSQL service",
        description:
          "Keeps PostgreSQL private on the VPS; application connections use TLS PgBouncer ports.",
        technologies: ["PostgreSQL", "PgBouncer"],
      },
      {
        id: "backup",
        name: "Backup and recovery",
        description:
          "Creates scheduled dumps on the VPS and supports upload, download, and restore flows.",
        technologies: ["pg_dump", "PostgreSQL custom format"],
      },
    ],
    flows: [
      {
        from: "dashboard",
        to: "identity",
        label: "Sign in and verify organization access",
      },
      {
        from: "dashboard",
        to: "api",
        label: "Server calls scoped API over HTTPS",
      },
      {
        from: "api",
        to: "database",
        label: "Local management and database operations",
      },
      {
        from: "database",
        to: "backup",
        label: "Scheduled snapshots and restores",
      },
    ],
  },
  jobatarium: {
    overview:
      "The dashboard and API persist queue state in PostgreSQL. A separate local worker claims leased jobs, runs only its configured handlers, and reports progress and artifacts. Perminister authorizes people and workers; private object storage holds files.",
    blocks: [
      {
        id: "dashboard",
        name: "Dashboard and job API",
        description:
          "Accepts job submissions, checks access, and tracks attempts, results, and workers.",
        technologies: ["Next.js", "TypeScript"],
      },
      {
        id: "identity",
        name: "Identity and worker keys",
        description:
          "Manages invited members, organization scope, and worker service keys.",
        technologies: ["Perminister", "Scoped service keys"],
      },
      {
        id: "queue",
        name: "Durable queue database",
        description:
          "Stores jobs, leases, attempts, worker status, and results.",
        technologies: ["PostgreSQL", "Nanogres workload identity"],
      },
      {
        id: "worker",
        name: "Local worker",
        description:
          "Claims jobs and runs only handlers configured on its machine.",
        technologies: ["Node.js", "TypeScript"],
      },
      {
        id: "artifacts",
        name: "Private job artifacts",
        description:
          "Stores input and output files in a dedicated private bucket using signed transfers.",
        technologies: ["DigitalOcean Spaces", "S3 compatible storage"],
      },
      {
        id: "callback",
        name: "Completion callback",
        description:
          "Sends signed job completion events to System Concepts and retries pending notifications.",
        technologies: ["HTTP API", "Signed callback", "Vercel Cron"],
      },
      {
        id: "systemconcepts",
        name: "System Concepts",
        description:
          "External app submits transcription and metadata jobs, then receives completion results.",
        technologies: ["External integration"],
      },
    ],
    flows: [
      {
        from: "dashboard",
        to: "identity",
        label: "Every user and worker action is authorized",
      },
      {
        from: "dashboard",
        to: "queue",
        label: "Submits and tracks durable jobs",
      },
      {
        from: "worker",
        to: "queue",
        label: "Claims leases and reports progress and results",
      },
      {
        from: "worker",
        to: "artifacts",
        label: "Transfers private job inputs and outputs",
      },
      {
        from: "dashboard",
        to: "artifacts",
        label: "Issues signed browser transfer URLs",
      },
      {
        from: "dashboard",
        to: "callback",
        label: "Dispatches completed job results",
      },
      {
        from: "callback",
        to: "systemconcepts",
        label: "Sends signed status and result callback",
      },
      {
        from: "systemconcepts",
        to: "dashboard",
        label: "Submits jobs with a scoped producer token",
      },
    ],
  },
};

export type PortfolioConnection = {
  fromSlug?: string;
  fromLabel?: string;
  toSlug?: string;
  toLabel?: string;
  kind: "integration" | "shared-tool";
  label: string;
};

export const portfolioConnections: PortfolioConnection[] = [
  {
    fromSlug: "visitoring",
    toSlug: "perminister",
    kind: "integration",
    label: "identity and project access",
  },
  {
    fromSlug: "postparticle",
    toSlug: "perminister",
    kind: "integration",
    label: "identity and project access",
  },
  {
    fromSlug: "nanogres",
    toSlug: "perminister",
    kind: "integration",
    label: "identity and organization permissions",
  },
  {
    fromSlug: "jobatarium",
    toSlug: "perminister",
    kind: "integration",
    label: "identity, access, and worker keys",
  },
  {
    fromSlug: "visitoring",
    toSlug: "nanogres",
    kind: "integration",
    label: "PostgreSQL via workload identity",
  },
  {
    fromSlug: "jobatarium",
    toSlug: "nanogres",
    kind: "integration",
    label: "PostgreSQL via workload identity",
  },
  {
    fromSlug: "hostpresent",
    toSlug: "peerovo",
    kind: "integration",
    label: "peer tickets, signaling, and ICE settings",
  },
  {
    fromSlug: "shiftingfront",
    toSlug: "peerovo",
    kind: "integration",
    label: "scoped peer tickets for online skirmishes",
  },
  {
    fromSlug: "hostpresent",
    toSlug: "visitoring",
    kind: "integration",
    label: "website analytics",
  },
  {
    fromSlug: "shiftingfront",
    toSlug: "visitoring",
    kind: "integration",
    label: "website analytics",
  },
  {
    fromSlug: "zakamurai",
    toSlug: "visitoring",
    kind: "integration",
    label: "website analytics",
  },
  {
    fromSlug: "jobatarium",
    toSlug: "visitoring",
    kind: "integration",
    label: "dashboard page view analytics",
  },
  {
    fromSlug: "jobatarium",
    toLabel: "System Concepts",
    kind: "integration",
    label: "exchanges jobs and signed completion callbacks",
  },
  {
    fromLabel: "Portfolio site",
    toSlug: "visitoring",
    kind: "integration",
    label: "website analytics",
  },
  {
    fromSlug: "repnix",
    toSlug: "shiftingfront",
    kind: "shared-tool",
    label: "repository health checks",
  },
  {
    fromSlug: "repnix",
    toSlug: "visitoring",
    kind: "shared-tool",
    label: "repository health checks",
  },
  {
    fromSlug: "repnix",
    toSlug: "postparticle",
    kind: "shared-tool",
    label: "repository health checks",
  },
  {
    fromSlug: "repnix",
    toSlug: "perminister",
    kind: "shared-tool",
    label: "repository health checks",
  },
  {
    fromSlug: "repnix",
    toSlug: "hostpresent",
    kind: "shared-tool",
    label: "repository health checks",
  },
  {
    fromSlug: "repnix",
    toSlug: "zakamurai",
    kind: "shared-tool",
    label: "repository health checks",
  },
  {
    fromSlug: "repnix",
    toSlug: "peerovo",
    kind: "shared-tool",
    label: "repository health checks",
  },
  {
    fromSlug: "repnix",
    toSlug: "nanogres",
    kind: "shared-tool",
    label: "repository health checks",
  },
  {
    fromSlug: "repnix",
    toSlug: "jobatarium",
    kind: "shared-tool",
    label: "repository health checks",
  },
  {
    fromSlug: "repnix",
    toLabel: "Portfolio site",
    kind: "shared-tool",
    label: "repository health checks",
  },
];
