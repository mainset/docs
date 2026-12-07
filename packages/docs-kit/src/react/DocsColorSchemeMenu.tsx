'use client';

import { Button } from '@mainset/react/components';
import { Menu } from '@mainset/react/containers';
import type { ColorScheme } from '@mainset/react/hooks';
import { useColorScheme } from '@mainset/react/hooks';
import React from 'react';

import { useDocs } from './docs-context.js';
import { MonitorIcon, MoonIcon, SunIcon } from './icons.js';

const COLOR_SCHEMES: readonly ColorScheme[] = ['light', 'dark', 'system'];

const ICON__BY_SCHEME = {
  light: SunIcon,
  dark: MoonIcon,
  system: MonitorIcon,
};

function DocsColorSchemeMenu() {
  const { ui } = useDocs();
  const { colorScheme: scheme, setColorScheme: setScheme } = useColorScheme();
  const SchemeIcon = ICON__BY_SCHEME[scheme];

  const labelByScheme: Record<ColorScheme, string> = {
    light: ui.colorSchemeLight,
    dark: ui.colorSchemeDark,
    system: ui.colorSchemeSystem,
  };

  return (
    <Menu mnuAlign="end">
      <Menu.Trigger>
        <Button
          btnIsIcon
          srfTheme="muted"
          srfVariant="ghost"
          aria-label={`${ui.colorScheme}: ${labelByScheme[scheme]}`}
        >
          <SchemeIcon />
        </Button>
      </Menu.Trigger>
      <Menu.List aria-label={ui.colorScheme}>
        <Menu.RadioGroup
          mnuValue={scheme}
          mnuOnValueChange={(value) => setScheme(value as ColorScheme)}
        >
          {COLOR_SCHEMES.map((option) => (
            <Menu.RadioItem key={option} mnuValue={option}>
              {labelByScheme[option]}
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
      </Menu.List>
    </Menu>
  );
}

export { DocsColorSchemeMenu };
