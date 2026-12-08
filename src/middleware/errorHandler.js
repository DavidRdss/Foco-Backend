function errorHandler(error, req, res, next) {
  console.error(error);

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ message: messages.join(' ') });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'O identificador informado é inválido.' });
  }

  if (error.name === 'MulterError') {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ message: 'O arquivo CSV pode ter no máximo 5 MB.' });
    }

    return res.status(400).json({ message: 'Não foi possível receber o arquivo enviado.' });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'O corpo da requisição contém um JSON inválido.' });
  }

  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }

  return res.status(500).json({ message: 'Erro interno do servidor.' });
}

module.exports = errorHandler;
