import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";

/** A person's picture, or first letter, beside their name. */
export const Person = ({ name, avatar }: { name: string; avatar?: string }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
    <Avatar
      src={avatar}
      alt=""
      sx={{
        width: 32,
        height: 32,
        fontSize: "0.8125rem",
        fontWeight: 600,
        color: "primary.main",
        bgcolor: "var(--brand-tint)",
      }}
    >
      {name.charAt(0).toUpperCase()}
    </Avatar>
    {name}
  </Box>
);
