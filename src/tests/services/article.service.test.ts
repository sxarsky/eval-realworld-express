import prismaMock from '../prisma-mock';
import {
  deleteComment,
  favoriteArticle,
  unfavoriteArticle,
} from '../../app/routes/article/article.service';

describe('ArticleService', () => {
  describe('deleteComment', () => {
    test('should throw an error ', () => {
      // Given
      const id = 123;
      const idUser = 456;

      // When
      // @ts-ignore
      prismaMock.comment.findFirst.mockResolvedValue(null);

      // Then
      expect(deleteComment(id, idUser)).rejects.toThrowError();
    });
  });

  describe('favoriteArticle', () => {
    const slug = 'how-to-train-your-dragon';
    const userId = 123;

    const mockedArticleResponse = {
      id: 1,
      slug,
      title: 'How to train your dragon',
      description: '',
      body: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      authorId: 456,
      favoritesCount: 1,
      tagList: [],
      favoritedBy: [{ id: userId }],
      author: {
        username: 'RealWorld',
        bio: null,
        image: null,
        followedBy: [],
      },
    };

    test('should return the favorited article with its favorites count', async () => {
      // When
      // @ts-ignore
      prismaMock.article.findUnique.mockResolvedValue({ favoritedBy: [] });
      // @ts-ignore
      prismaMock.article.update.mockResolvedValue(mockedArticleResponse);

      // Then
      await expect(favoriteArticle(slug, userId)).resolves.toMatchObject({
        favorited: true,
        favoritesCount: 1,
      });
    });

    test('should throw an error if the article is not found', async () => {
      // When
      prismaMock.article.findUnique.mockResolvedValue(null);

      // Then
      await expect(favoriteArticle(slug, userId)).rejects.toThrowError();
    });
  });

  describe('unfavoriteArticle', () => {
    const slug = 'how-to-train-your-dragon';
    const userId = 123;

    const mockedArticleResponse = {
      id: 1,
      slug,
      title: 'How to train your dragon',
      description: '',
      body: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      authorId: 456,
      favoritesCount: 0,
      tagList: [],
      favoritedBy: [],
      author: {
        username: 'RealWorld',
        bio: null,
        image: null,
        followedBy: [],
      },
    };

    test('should return the unfavorited article with its favorites count', async () => {
      // When
      // @ts-ignore
      prismaMock.article.findUnique.mockResolvedValue({ id: 1 });
      // @ts-ignore
      prismaMock.article.update.mockResolvedValue(mockedArticleResponse);

      // Then
      await expect(unfavoriteArticle(slug, userId)).resolves.toMatchObject({
        favorited: false,
        favoritesCount: 0,
      });
    });

    test('should throw an error if the article is not found', async () => {
      // When
      prismaMock.article.findUnique.mockResolvedValue(null);

      // Then
      await expect(unfavoriteArticle(slug, userId)).rejects.toThrowError();
    });
  });
});
