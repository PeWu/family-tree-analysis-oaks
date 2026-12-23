/*!
 * Ancestor Lives Timeline — OAKS v1 Plugin Entry Point
 * Adapted from hurricaneworks/family-tree-analysis (src/app/lives/Lives.tsx & lives/page.tsx)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */

/// <reference types="@oaksjs/plugin/assets" />

import { autoMountPlugin } from '@oaksjs/plugin/helpers';
import { createAncestorLivesTimelineCallbacks } from './controller.js';

export { createAncestorLivesTimelineCallbacks } from './controller.js';

autoMountPlugin(createAncestorLivesTimelineCallbacks);
