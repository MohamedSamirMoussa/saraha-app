export const success = ({ res, status = 200, data, message = "Done" }) => {
  res.status(status).json({ data, message, status });
};
