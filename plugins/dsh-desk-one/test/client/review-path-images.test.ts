import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { noteImageUrl } from '../../lib/client/notebook/review/path-images.js'


const DESKTOP_BASE = 'dsh-app://app/'
const WEB_BASE = 'http://127.0.0.1:57281/'
const DOCUMENT_PATH = '/notes/Read-Learn/AI/article.md'


describe('批注视图的本地图片地址解析', () => {
  it('相对路径按所在文档目录解析为认证文件路由，并保留中文与空格编码', () => {
    assert.equal(
      noteImageUrl(DESKTOP_BASE, DOCUMENT_PATH, '../../assets/images/diagram 01.gif'),
      'dsh-app://app/api/file?path=%2Fnotes%2FRead-Learn%2FAI%2F..%2F..%2Fassets%2Fimages%2Fdiagram%2001.gif',
    )
    assert.equal(
      noteImageUrl(WEB_BASE, '/notes/笔记/文章.md', '../../assets/images/图 01.gif'),
      'http://127.0.0.1:57281/api/file?path=%2Fnotes%2F%E7%AC%94%E8%AE%B0%2F..%2F..%2Fassets%2Fimages%2F%E5%9B%BE%2001.gif',
    )
  })

  it('绝对本地路径直接生成文件路由，查询串与锚点不进入文件名', () => {
    assert.equal(
      noteImageUrl(WEB_BASE, DOCUMENT_PATH, '/notes/assets/cover.png?raw=1#top'),
      'http://127.0.0.1:57281/api/file?path=%2Fnotes%2Fassets%2Fcover.png',
    )
    assert.equal(noteImageUrl(DESKTOP_BASE, undefined, '/notes/assets/cover.png'), 'dsh-app://app/api/file?path=%2Fnotes%2Fassets%2Fcover.png')
  })

  it('作者填写的百分号转义会先解码，非法转义直接放弃', () => {
    assert.equal(
      noteImageUrl(WEB_BASE, DOCUMENT_PATH, './%E5%9B%BE%2001.png'),
      'http://127.0.0.1:57281/api/file?path=%2Fnotes%2FRead-Learn%2FAI%2F.%2F%E5%9B%BE%2001.png',
    )
    assert.equal(noteImageUrl(WEB_BASE, DOCUMENT_PATH, './bad%E0%A4%A.png'), undefined)
  })

  it('远程地址与非文件协议不由本地解析器接管', () => {
    for (const destination of [
      'https://example.com/a.png',
      'http://example.com/a.png',
      'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
      'blob:dsh-app://app/1',
      'file:///notes/a.png',
      'javascript:alert(1)',
    ]) {
      assert.equal(noteImageUrl(WEB_BASE, DOCUMENT_PATH, destination), undefined, destination)
    }
  })

  it('空目标、没有文档路径的相对引用与不支持的基础地址返回 undefined', () => {
    assert.equal(noteImageUrl(WEB_BASE, DOCUMENT_PATH, ''), undefined)
    assert.equal(noteImageUrl(WEB_BASE, DOCUMENT_PATH, '#only-fragment'), undefined)
    assert.equal(noteImageUrl(WEB_BASE, undefined, './a.png'), undefined)
    assert.equal(noteImageUrl('ftp://example.com/', DOCUMENT_PATH, '/notes/a.png'), undefined)
  })

  it('带部署前缀的 Web 地址保留前缀', () => {
    assert.equal(
      noteImageUrl('https://example.com/prefix/', DOCUMENT_PATH, '/notes/a.png'),
      'https://example.com/prefix/api/file?path=%2Fnotes%2Fa.png',
    )
  })

  it('Windows 文档与驱动器路径按原生绝对路径处理', () => {
    assert.equal(
      noteImageUrl(WEB_BASE, 'D:\\notes\\Read-Learn\\AI\\article.md', '..\\assets\\cover.png'),
      'http://127.0.0.1:57281/api/file?path=D%3A%5Cnotes%5CRead-Learn%5CAI%5C..%5Cassets%5Ccover.png',
    )
    assert.equal(
      noteImageUrl(WEB_BASE, 'D:\\notes\\article.md', 'C:/assets/cover.png'),
      'http://127.0.0.1:57281/api/file?path=C%3A%2Fassets%2Fcover.png',
    )
  })
})
