import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import MenuIcon from '@mui/icons-material/Menu';
import {
  useTheme,
  AppBar,
  Box,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
} from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { FULLNAME } from '../constants';
import { useColorMode } from '../hooks';
import * as Pages from '../pages';

export default function Navbar() {
  const theme = useTheme();

  const colorMode = useColorMode();

  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebarMenu = (open: boolean) => (event: React.KeyboardEvent | React.MouseEvent) => {
    if (
      (event.type === 'keydown' && (event as React.KeyboardEvent).key === 'Tab') ||
      (event as React.KeyboardEvent).key === 'Shift' ||
      (event as React.KeyboardEvent).key === 'Enter'
    ) {
      return;
    }
    setIsOpen(open);
  };

  return (
    <Box>
      <AppBar
        position="fixed"
        sx={{
          backgroundColor: 'background.default',
          color: 'text.primary',
          borderRadius: '0px 0px 20px 20px',
          width: '90%',
          left: '5%',
        }}
      >
        <Toolbar>
          <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-start' }}>
            <Typography
              variant="h6"
              component="div"
              sx={{
                whiteSpace: 'nowrap',
                fontWeight: 'bold',
              }}
            >
              {FULLNAME}
            </Typography>
          </Box>

          <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
            <Box sx={{ display: { xs: 'none', sm: 'flex' } }}>
              {Object.entries(Pages)
                .sort(([, a], [, b]) => (a.order || 9) - (b.order || 9))
                .map(([PageName]) => {
                  const path =
                    PageName.toLowerCase() === 'home' ? '/' : `/${PageName.toLowerCase()}`;
                  return (
                    <Button key={PageName} component={Link} to={path} color="inherit">
                      {PageName}
                    </Button>
                  );
                })}
            </Box>
            <Box sx={{ display: { xs: 'flex', sm: 'none' } }}>
              <IconButton
                size="large"
                edge="start"
                color="inherit"
                aria-label="menu"
                onClick={toggleSidebarMenu(true)}
              >
                <MenuIcon />
              </IconButton>

              <Drawer
                anchor="right"
                open={isOpen}
                onClose={toggleSidebarMenu(false)}
                slotProps={{
                  paper: {
                    sx: {
                      backgroundColor: 'background.default',
                      color: 'text.primary',
                      backgroundImage: 'none',
                    },
                  },
                }}
              >
                <Box
                  sx={{ width: 250 }}
                  role="presentation"
                  onClick={toggleSidebarMenu(false)}
                  onKeyDown={toggleSidebarMenu(false)}
                >
                  <List>
                    {Object.entries(Pages)
                      .sort(([, a], [, b]) => (a.order || 9) - (b.order || 9))
                      .map(([PageName]) => {
                        const path =
                          PageName.toLowerCase() === 'home' ? '/' : `/${PageName.toLowerCase()}`;
                        return (
                          <ListItem key={PageName} disablePadding>
                            <ListItemButton component={Link} to={path}>
                              <ListItemText primary={PageName} />
                            </ListItemButton>
                          </ListItem>
                        );
                      })}
                  </List>
                </Box>
              </Drawer>
            </Box>
            <IconButton onClick={colorMode.toggleColorMode} color="inherit">
              {theme.palette.mode === 'dark' ? <DarkModeIcon /> : <LightModeIcon />}
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>
      <Toolbar />
    </Box>
  );
}
